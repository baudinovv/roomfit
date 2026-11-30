package kz.roomfit.match;

import kz.roomfit.chat.Conversation;
import kz.roomfit.chat.ConversationRepository;
import kz.roomfit.chat.Message;
import kz.roomfit.chat.MessageRepository;
import kz.roomfit.common.ApiException;
import kz.roomfit.config.RoomfitProperties;
import kz.roomfit.match.MatchAction.Decision;
import kz.roomfit.match.MatchEngine.Point;
import kz.roomfit.safety.BlockRepository;
import kz.roomfit.user.User;
import kz.roomfit.user.UserDtos.PublicUser;
import kz.roomfit.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class MatchService {

    public static final int MAX_MATCHES = 30;

    public enum Status { NEW, THEY_WANT_INTRO, INTRO_SENT, CONNECTED }

    public record MatchCard(PublicUser user, List<Point> reasons, List<Point> conflicts,
                            Status status, Long conversationId, Integer myRating) {}

    public record IntroResult(Status status, Long conversationId) {}

    private final UserRepository users;
    private final MatchActionRepository actions;
    private final ConversationRepository conversations;
    private final MessageRepository messages;
    private final BlockRepository blocks;
    private final RoomfitProperties props;

    public MatchService(UserRepository users, MatchActionRepository actions, ConversationRepository conversations,
                        MessageRepository messages, BlockRepository blocks, RoomfitProperties props) {
        this.users = users;
        this.actions = actions;
        this.conversations = conversations;
        this.messages = messages;
        this.blocks = blocks;
        this.props = props;
    }

    /**
     * Ranked suggestions. Loads all students in memory, which is fine for the pilot (hundreds of users);
     * move filtering into SQL before scaling.
     */
    @Transactional(readOnly = true)
    public List<MatchCard> matchesFor(User me) {
        if (!me.hasBasics() || !me.hasLifestyle()) {
            throw ApiException.badRequest("PROFILE_INCOMPLETE", "Fill in your lifestyle profile first");
        }
        var myProfile = MatchEngine.Profile.of(me);
        Set<Long> hidden = blocks.hiddenFor(me.getId());
        Map<Long, MatchAction> mine = actions.findByFromUserId(me.getId()).stream()
                .collect(Collectors.toMap(MatchAction::getToUserId, Function.identity()));
        Set<Long> wantMe = actions.findByToUserIdAndDecision(me.getId(), Decision.INTRO).stream()
                .map(MatchAction::getFromUserId).collect(Collectors.toSet());

        record Scored(User user, MatchEngine.Result result) {}

        return users.findAll().stream()
                .filter(u -> !u.getId().equals(me.getId()))
                .filter(u -> u.hasBasics() && u.hasLifestyle())
                .filter(u -> !hidden.contains(u.getId()))
                .filter(u -> {
                    MatchAction a = mine.get(u.getId());
                    return a == null || a.getDecision() != Decision.SKIP;
                })
                .map(u -> new Scored(u, MatchEngine.evaluate(myProfile, MatchEngine.Profile.of(u))))
                .filter(s -> s.result().compatible())
                .sorted(Comparator.comparingInt((Scored s) -> wantMe.contains(s.user().getId()) ? 0 : 1)
                        .thenComparingInt(s -> -s.result().score()))
                .limit(MAX_MATCHES)
                .map(s -> {
                    Long otherId = s.user().getId();
                    MatchAction a = mine.get(otherId);
                    Long convId = conversations.findBetween(me.getId(), otherId).map(Conversation::getId).orElse(null);
                    Status status = status(a, wantMe.contains(otherId), convId);
                    return new MatchCard(PublicUser.of(s.user()), s.result().reasons(), s.result().conflicts(),
                            status, status == Status.CONNECTED ? convId : null,
                            a == null ? null : a.getExplanationRating());
                })
                .toList();
    }

    private static Status status(MatchAction mine, boolean theyWant, Long convId) {
        boolean iWant = mine != null && mine.getDecision() == Decision.INTRO;
        if (iWant && theyWant && convId != null) return Status.CONNECTED;
        if (iWant) return Status.INTRO_SENT;
        if (theyWant) return Status.THEY_WANT_INTRO;
        return Status.NEW;
    }

    /** "Introduce us". When both students agree, the chat opens. */
    @Transactional
    public IntroResult intro(User me, Long otherId) {
        User other = loadTarget(me, otherId);
        decide(me.getId(), otherId, Decision.INTRO);

        // Demo students in dev mode say yes immediately so the flow can be shown end to end.
        if (props.devMode() && other.isDemo()) {
            decide(otherId, me.getId(), Decision.INTRO);
        }

        boolean theyWant = actions.findByFromUserIdAndToUserId(otherId, me.getId())
                .map(a -> a.getDecision() == Decision.INTRO).orElse(false);
        if (!theyWant) return new IntroResult(Status.INTRO_SENT, null);

        Conversation conv = conversations.findBetween(me.getId(), otherId).orElseGet(() -> {
            Conversation c = conversations.save(new Conversation(me.getId(), otherId, Conversation.Origin.MATCH));
            if (props.devMode() && other.isDemo()) {
                messages.save(new Message(c.getId(), otherId,
                        "Hi " + me.getName() + "! Nice to match. Want to meet for coffee near campus and talk about the flat?"));
            }
            return c;
        });
        return new IntroResult(Status.CONNECTED, conv.getId());
    }

    @Transactional
    public void skip(User me, Long otherId) {
        loadTarget(me, otherId);
        decide(me.getId(), otherId, Decision.SKIP);
    }

    @Transactional
    public void rate(User me, Long otherId, int rating) {
        if (rating < 1 || rating > 5) throw ApiException.badRequest("VALIDATION", "Rating must be 1-5");
        loadTarget(me, otherId);
        MatchAction a = actions.findByFromUserIdAndToUserId(me.getId(), otherId)
                .orElseGet(() -> new MatchAction(me.getId(), otherId));
        a.setExplanationRating(rating);
        a.setUpdatedAt(Instant.now());
        actions.save(a);
    }

    /** Conflicts between two students, used for first-chat conversation starters. */
    @Transactional(readOnly = true)
    public List<Point> conflictsBetween(User me, User other) {
        if (!me.hasLifestyle() || !other.hasLifestyle()) return List.of();
        return MatchEngine.evaluate(MatchEngine.Profile.of(me), MatchEngine.Profile.of(other)).conflicts();
    }

    private User loadTarget(User me, Long otherId) {
        if (me.getId().equals(otherId)) throw ApiException.badRequest("SELF", "That is you");
        User other = users.findById(otherId).orElseThrow(() -> ApiException.notFound("Student"));
        if (blocks.eitherBlocked(me.getId(), otherId)) throw ApiException.notFound("Student");
        return other;
    }

    private void decide(Long from, Long to, Decision decision) {
        MatchAction a = actions.findByFromUserIdAndToUserId(from, to).orElseGet(() -> new MatchAction(from, to));
        a.setDecision(decision);
        a.setUpdatedAt(Instant.now());
        actions.save(a);
    }
}
