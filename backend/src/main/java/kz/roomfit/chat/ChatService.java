package kz.roomfit.chat;

import kz.roomfit.common.ApiException;
import kz.roomfit.listing.Listing;
import kz.roomfit.listing.ListingRepository;
import kz.roomfit.match.MatchEngine.Point;
import kz.roomfit.match.MatchService;
import kz.roomfit.safety.BlockRepository;
import kz.roomfit.user.User;
import kz.roomfit.user.UserDtos.PublicUser;
import kz.roomfit.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ChatService {

    public record ListingRef(Long id, String title, int price) {}

    public record ConversationSummary(Long id, PublicUser other, String lastMessage, Instant lastMessageAt,
                                      boolean lastFromMe, ListingRef listing) {}

    /** {@code conflicts} drive the "questions to ask before moving in" hints in the app. */
    public record ConversationDetail(Long id, Conversation.Origin origin, PublicUser other, ListingRef listing,
                                     List<Point> conflicts) {}

    public record MessageView(Long id, Long senderId, boolean mine, String text, Instant createdAt) {}

    private final ConversationRepository conversations;
    private final MessageRepository messages;
    private final UserRepository users;
    private final ListingRepository listings;
    private final BlockRepository blocks;
    private final MatchService matchService;

    public ChatService(ConversationRepository conversations, MessageRepository messages, UserRepository users,
                       ListingRepository listings, BlockRepository blocks, MatchService matchService) {
        this.conversations = conversations;
        this.messages = messages;
        this.users = users;
        this.listings = listings;
        this.blocks = blocks;
        this.matchService = matchService;
    }

    @Transactional(readOnly = true)
    public List<ConversationSummary> list(User me) {
        Set<Long> hidden = blocks.hiddenFor(me.getId());
        List<Conversation> convs = conversations.findAllInvolving(me.getId()).stream()
                .filter(c -> !hidden.contains(c.otherThan(me.getId())))
                .toList();
        Map<Long, User> others = users.findAllById(convs.stream().map(c -> c.otherThan(me.getId())).toList())
                .stream().collect(Collectors.toMap(User::getId, Function.identity()));
        return convs.stream()
                .filter(c -> others.containsKey(c.otherThan(me.getId())))
                .map(c -> {
                    var last = messages.findFirstByConversationIdOrderByIdDesc(c.getId());
                    return new ConversationSummary(c.getId(), PublicUser.of(others.get(c.otherThan(me.getId()))),
                            last.map(Message::getText).orElse(null), c.getLastMessageAt(),
                            last.map(m -> m.getSenderId().equals(me.getId())).orElse(false),
                            listingRef(c.getListingId()));
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public ConversationDetail detail(User me, Long id) {
        Conversation c = accessible(me, id);
        User other = users.findById(c.otherThan(me.getId())).orElseThrow(() -> ApiException.notFound("Conversation"));
        return new ConversationDetail(c.getId(), c.getOrigin(), PublicUser.of(other), listingRef(c.getListingId()),
                matchService.conflictsBetween(me, other));
    }

    @Transactional(readOnly = true)
    public List<MessageView> messages(User me, Long id, long afterId) {
        accessible(me, id);
        return messages.findTop200ByConversationIdAndIdGreaterThanOrderByIdAsc(id, afterId).stream()
                .map(m -> view(m, me.getId()))
                .toList();
    }

    @Transactional
    public MessageView send(User me, Long id, String text) {
        Conversation c = accessible(me, id);
        String clean = text == null ? "" : text.strip();
        if (clean.isEmpty()) throw ApiException.badRequest("EMPTY_MESSAGE", "Message is empty");
        if (clean.length() > 2000) throw ApiException.badRequest("VALIDATION", "Message is too long");
        Message m = messages.save(new Message(c.getId(), me.getId(), clean));
        c.setLastMessageAt(m.getCreatedAt());
        return view(m, me.getId());
    }

    private Conversation accessible(User me, Long id) {
        Conversation c = conversations.findById(id).orElseThrow(() -> ApiException.notFound("Conversation"));
        if (!c.involves(me.getId()) || blocks.eitherBlocked(me.getId(), c.otherThan(me.getId()))) {
            throw ApiException.notFound("Conversation");
        }
        return c;
    }

    private ListingRef listingRef(Long listingId) {
        if (listingId == null) return null;
        return listings.findById(listingId)
                .map((Listing l) -> new ListingRef(l.getId(), l.getTitle(), l.getPrice()))
                .orElse(null);
    }

    private static MessageView view(Message m, Long meId) {
        return new MessageView(m.getId(), m.getSenderId(), m.getSenderId().equals(meId), m.getText(), m.getCreatedAt());
    }
}
