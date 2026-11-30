package kz.roomfit.safety;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import kz.roomfit.common.ApiException;
import kz.roomfit.common.Enums.ReportReason;
import kz.roomfit.user.CurrentUser;
import kz.roomfit.user.User;
import kz.roomfit.user.UserDtos.PublicUser;
import kz.roomfit.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
public class SafetyController {

    private final ReportRepository reports;
    private final BlockRepository blocks;
    private final UserRepository users;
    private final CurrentUser currentUser;

    public SafetyController(ReportRepository reports, BlockRepository blocks, UserRepository users, CurrentUser currentUser) {
        this.reports = reports;
        this.blocks = blocks;
        this.users = users;
        this.currentUser = currentUser;
    }

    public record ReportRequest(Long userId, Long listingId, @NotNull ReportReason reason,
                                @Size(max = 1000) String comment) {}

    @PostMapping("/api/reports")
    @ResponseStatus(HttpStatus.CREATED)
    public void report(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ReportRequest req) {
        if (req.userId() == null && req.listingId() == null) {
            throw ApiException.badRequest("VALIDATION", "Report a student or a listing");
        }
        Report r = new Report();
        r.setReporterId(currentUser.load(jwt).getId());
        r.setTargetUserId(req.userId());
        r.setTargetListingId(req.listingId());
        r.setReason(req.reason());
        r.setComment(req.comment());
        r.setCreatedAt(Instant.now());
        reports.save(r);
    }

    @GetMapping("/api/blocks")
    public List<PublicUser> blocked(@AuthenticationPrincipal Jwt jwt) {
        List<Long> ids = blocks.findByBlockerId(CurrentUser.id(jwt)).stream().map(Block::getBlockedId).toList();
        return users.findAllById(ids).stream().map(PublicUser::of).toList();
    }

    @PostMapping("/api/blocks/{userId}")
    @Transactional
    public ResponseEntity<Void> block(@AuthenticationPrincipal Jwt jwt, @PathVariable Long userId) {
        User me = currentUser.load(jwt);
        if (me.getId().equals(userId)) throw ApiException.badRequest("SELF", "You cannot block yourself");
        if (!users.existsById(userId)) throw ApiException.notFound("Student");
        if (blocks.findByBlockerIdAndBlockedId(me.getId(), userId).isEmpty()) {
            blocks.save(new Block(me.getId(), userId));
        }
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/api/blocks/{userId}")
    @Transactional
    public ResponseEntity<Void> unblock(@AuthenticationPrincipal Jwt jwt, @PathVariable Long userId) {
        blocks.findByBlockerIdAndBlockedId(CurrentUser.id(jwt), userId).ifPresent(blocks::delete);
        return ResponseEntity.noContent().build();
    }

    // ---- Moderation (ADMIN) ----

    @GetMapping("/api/admin/reports")
    public List<Report> openReports() {
        return reports.findByResolvedFalseOrderByCreatedAtDesc();
    }

    @PatchMapping("/api/admin/reports/{id}/resolve")
    @Transactional
    public ResponseEntity<Void> resolve(@PathVariable Long id) {
        reports.findById(id).orElseThrow(() -> ApiException.notFound("Report")).setResolved(true);
        return ResponseEntity.noContent().build();
    }
}
