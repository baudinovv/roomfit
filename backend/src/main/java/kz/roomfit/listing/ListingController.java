package kz.roomfit.listing;

import jakarta.validation.Valid;
import kz.roomfit.common.Enums.District;
import kz.roomfit.common.Enums.ListingType;
import kz.roomfit.listing.ListingDtos.ListingForm;
import kz.roomfit.listing.ListingDtos.ListingView;
import kz.roomfit.user.CurrentUser;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class ListingController {

    private final ListingService listings;
    private final CurrentUser currentUser;

    public ListingController(ListingService listings, CurrentUser currentUser) {
        this.listings = listings;
        this.currentUser = currentUser;
    }

    public record ActiveRequest(boolean active) {}

    @GetMapping("/api/listings")
    public List<ListingView> search(@AuthenticationPrincipal Jwt jwt,
                                    @RequestParam(required = false) Integer maxPrice,
                                    @RequestParam(required = false) District district,
                                    @RequestParam(required = false) ListingType type,
                                    @RequestParam(defaultValue = "false") boolean verifiedOnly) {
        return listings.search(currentUser.load(jwt), maxPrice, district, type, verifiedOnly);
    }

    @GetMapping("/api/listings/mine")
    public List<ListingView> mine(@AuthenticationPrincipal Jwt jwt) {
        return listings.mine(currentUser.load(jwt));
    }

    @GetMapping("/api/listings/{id}")
    public ListingView get(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return listings.get(currentUser.load(jwt), id);
    }

    @PostMapping("/api/listings")
    @ResponseStatus(HttpStatus.CREATED)
    public ListingView create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ListingForm form) {
        return listings.create(currentUser.load(jwt), form);
    }

    @PutMapping("/api/listings/{id}")
    public ListingView update(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id, @Valid @RequestBody ListingForm form) {
        return listings.update(currentUser.load(jwt), id, form);
    }

    @PatchMapping("/api/listings/{id}/active")
    public ResponseEntity<Void> setActive(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id, @RequestBody ActiveRequest req) {
        listings.setActive(currentUser.load(jwt), id, req.active());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/api/listings/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        listings.delete(currentUser.load(jwt), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/api/listings/{id}/contact")
    public Map<String, Long> contact(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return Map.of("conversationId", listings.contact(currentUser.load(jwt), id));
    }

    /** Moderation: mark a listing as checked. Requires ADMIN (see SecurityConfig). */
    @PatchMapping("/api/admin/listings/{id}/verify")
    public ListingView verify(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
                              @RequestBody ListingDtos.VerifyRequest req) {
        return listings.setVerified(currentUser.load(jwt), id, req.verified());
    }
}
