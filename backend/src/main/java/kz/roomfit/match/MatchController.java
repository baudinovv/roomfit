package kz.roomfit.match;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import kz.roomfit.user.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchService matches;
    private final CurrentUser currentUser;

    public MatchController(MatchService matches, CurrentUser currentUser) {
        this.matches = matches;
        this.currentUser = currentUser;
    }

    public record RatingRequest(@Min(1) @Max(5) int rating) {}

    @GetMapping
    public List<MatchService.MatchCard> list(@AuthenticationPrincipal Jwt jwt) {
        return matches.matchesFor(currentUser.load(jwt));
    }

    @PostMapping("/{userId}/intro")
    public MatchService.IntroResult intro(@AuthenticationPrincipal Jwt jwt, @PathVariable Long userId) {
        return matches.intro(currentUser.load(jwt), userId);
    }

    @PostMapping("/{userId}/skip")
    public ResponseEntity<Void> skip(@AuthenticationPrincipal Jwt jwt, @PathVariable Long userId) {
        matches.skip(currentUser.load(jwt), userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{userId}/rating")
    public ResponseEntity<Void> rate(@AuthenticationPrincipal Jwt jwt, @PathVariable Long userId,
                                     @RequestBody RatingRequest req) {
        matches.rate(currentUser.load(jwt), userId, req.rating());
        return ResponseEntity.noContent().build();
    }
}
