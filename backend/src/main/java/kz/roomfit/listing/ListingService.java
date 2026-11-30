package kz.roomfit.listing;

import kz.roomfit.chat.Conversation;
import kz.roomfit.chat.ConversationRepository;
import kz.roomfit.common.ApiException;
import kz.roomfit.common.Enums.District;
import kz.roomfit.common.Enums.ListingType;
import kz.roomfit.listing.ListingDtos.ListingForm;
import kz.roomfit.listing.ListingDtos.ListingView;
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
public class ListingService {

    private final ListingRepository listings;
    private final UserRepository users;
    private final BlockRepository blocks;
    private final ConversationRepository conversations;

    public ListingService(ListingRepository listings, UserRepository users, BlockRepository blocks,
                          ConversationRepository conversations) {
        this.listings = listings;
        this.users = users;
        this.blocks = blocks;
        this.conversations = conversations;
    }

    @Transactional(readOnly = true)
    public List<ListingView> search(User me, Integer maxPrice, District district, ListingType type, boolean verifiedOnly) {
        Set<Long> hidden = blocks.hiddenFor(me.getId());
        List<Listing> found = listings.search(maxPrice, district, type, verifiedOnly).stream()
                .filter(l -> !hidden.contains(l.getOwnerId()))
                .toList();
        return views(found, me.getId());
    }

    @Transactional(readOnly = true)
    public List<ListingView> mine(User me) {
        return views(listings.findByOwnerIdOrderByCreatedAtDesc(me.getId()), me.getId());
    }

    @Transactional(readOnly = true)
    public ListingView get(User me, Long id) {
        Listing l = load(id);
        if (!l.getOwnerId().equals(me.getId()) && (!l.isActive() || blocks.eitherBlocked(me.getId(), l.getOwnerId()))) {
            throw ApiException.notFound("Listing");
        }
        return views(List.of(l), me.getId()).getFirst();
    }

    @Transactional
    public ListingView create(User me, ListingForm form) {
        Listing l = new Listing();
        l.setOwnerId(me.getId());
        l.setCreatedAt(Instant.now());
        apply(l, form);
        return views(List.of(listings.save(l)), me.getId()).getFirst();
    }

    @Transactional
    public ListingView update(User me, Long id, ListingForm form) {
        Listing l = owned(me, id);
        apply(l, form);
        // Changed content has to be checked again.
        l.setVerified(false);
        return views(List.of(l), me.getId()).getFirst();
    }

    @Transactional
    public void setActive(User me, Long id, boolean active) {
        owned(me, id).setActive(active);
    }

    @Transactional
    public void delete(User me, Long id) {
        listings.delete(owned(me, id));
    }

    /** Opens (or reuses) a chat with the listing owner. */
    @Transactional
    public Long contact(User me, Long id) {
        Listing l = load(id);
        if (l.getOwnerId().equals(me.getId())) throw ApiException.badRequest("SELF", "This is your listing");
        if (!l.isActive() || blocks.eitherBlocked(me.getId(), l.getOwnerId())) throw ApiException.notFound("Listing");
        Conversation c = conversations.findBetween(me.getId(), l.getOwnerId())
                .orElseGet(() -> new Conversation(me.getId(), l.getOwnerId(), Conversation.Origin.LISTING));
        c.setListingId(l.getId());
        return conversations.save(c).getId();
    }

    @Transactional
    public ListingView setVerified(User admin, Long id, boolean verified) {
        Listing l = load(id);
        l.setVerified(verified);
        return views(List.of(l), admin.getId()).getFirst();
    }

    private void apply(Listing l, ListingForm f) {
        l.setTitle(f.title().trim());
        l.setDescription(f.description());
        l.setType(f.type());
        l.setDistrict(f.district());
        l.setAddress(f.address());
        l.setNearUniversity(f.nearUniversity());
        l.setPrice(f.price());
        l.setRooms(f.rooms());
        l.setAvailableFrom(f.availableFrom());
        l.getPhotoUrls().clear();
        if (f.photoUrls() != null) l.getPhotoUrls().addAll(f.photoUrls());
    }

    private Listing load(Long id) {
        return listings.findById(id).orElseThrow(() -> ApiException.notFound("Listing"));
    }

    private Listing owned(User me, Long id) {
        Listing l = load(id);
        if (!l.getOwnerId().equals(me.getId())) throw ApiException.forbidden("Not your listing");
        return l;
    }

    private List<ListingView> views(List<Listing> list, Long viewerId) {
        Set<Long> ownerIds = list.stream().map(Listing::getOwnerId).collect(Collectors.toSet());
        Map<Long, User> owners = users.findAllById(ownerIds).stream()
                .collect(Collectors.toMap(User::getId, Function.identity()));
        return list.stream()
                .filter(l -> owners.containsKey(l.getOwnerId()))
                .map(l -> ListingView.of(l, PublicUser.of(owners.get(l.getOwnerId())), viewerId))
                .toList();
    }
}
