package kz.roomfit.user;

import kz.roomfit.auth.VerificationCodeRepository;
import kz.roomfit.chat.Conversation;
import kz.roomfit.chat.ConversationRepository;
import kz.roomfit.chat.MessageRepository;
import kz.roomfit.common.ApiException;
import kz.roomfit.listing.ListingRepository;
import kz.roomfit.match.MatchActionRepository;
import kz.roomfit.safety.BlockRepository;
import kz.roomfit.safety.ReportRepository;
import kz.roomfit.user.UserDtos.Lifestyle;
import kz.roomfit.user.UserDtos.UpdateBasics;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.List;

@Service
public class MeService {

    private final UserRepository users;
    private final ListingRepository listings;
    private final ConversationRepository conversations;
    private final MessageRepository messages;
    private final MatchActionRepository actions;
    private final BlockRepository blocks;
    private final ReportRepository reports;
    private final VerificationCodeRepository codes;

    public MeService(UserRepository users, ListingRepository listings, ConversationRepository conversations,
                     MessageRepository messages, MatchActionRepository actions, BlockRepository blocks,
                     ReportRepository reports, VerificationCodeRepository codes) {
        this.users = users;
        this.listings = listings;
        this.conversations = conversations;
        this.messages = messages;
        this.actions = actions;
        this.blocks = blocks;
        this.reports = reports;
        this.codes = codes;
    }

    @Transactional
    public User updateBasics(User me, UpdateBasics req) {
        me.setName(req.name().trim());
        me.setAge(req.age());
        me.setGender(req.gender());
        me.setRoommateGender(req.roommateGender());
        me.setBio(req.bio() == null ? null : req.bio().trim());
        me.setPhotoUrl(req.photoUrl());
        return users.save(me);
    }

    @Transactional
    public User updateLifestyle(User me, Lifestyle req) {
        if (req.budgetMin() > req.budgetMax()) {
            throw ApiException.badRequest("BUDGET_RANGE", "Minimum budget is higher than maximum");
        }
        me.setBudgetMin(req.budgetMin());
        me.setBudgetMax(req.budgetMax());
        me.getDistricts().clear();
        if (!req.districts().isEmpty()) me.getDistricts().addAll(EnumSet.copyOf(req.districts()));
        me.setSleep(req.sleep());
        me.setGuests(req.guests());
        me.setCleanliness(req.cleanliness());
        me.setSmoking(req.smoking());
        me.setNoise(req.noise());
        me.setPets(req.pets());
        return users.save(me);
    }

    /** Right to erasure: removes the account and everything tied to it. */
    @Transactional
    public void deleteAccount(User me) {
        Long id = me.getId();
        List<Long> convIds = conversations.findAllInvolving(id).stream().map(Conversation::getId).toList();
        if (!convIds.isEmpty()) messages.deleteByConversationIds(convIds);
        conversations.deleteAllInvolving(id);
        actions.deleteAllInvolving(id);
        blocks.deleteAllInvolving(id);
        reports.deleteByReporter(id);
        listings.deleteAll(listings.findByOwnerIdOrderByCreatedAtDesc(id));
        codes.deleteByEmail(me.getEmail());
        users.delete(me);
    }
}
