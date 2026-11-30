package kz.roomfit.user;

import jakarta.validation.Valid;
import kz.roomfit.user.UserDtos.Lifestyle;
import kz.roomfit.user.UserDtos.Me;
import kz.roomfit.user.UserDtos.UpdateBasics;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me")
public class MeController {

    private final MeService me;
    private final CurrentUser currentUser;

    public MeController(MeService me, CurrentUser currentUser) {
        this.me = me;
        this.currentUser = currentUser;
    }

    @GetMapping
    public Me get(@AuthenticationPrincipal Jwt jwt) {
        return Me.of(currentUser.load(jwt));
    }

    @PutMapping
    public Me updateBasics(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody UpdateBasics req) {
        return Me.of(me.updateBasics(currentUser.load(jwt), req));
    }

    @PutMapping("/lifestyle")
    public Me updateLifestyle(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody Lifestyle req) {
        return Me.of(me.updateLifestyle(currentUser.load(jwt), req));
    }

    @DeleteMapping
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt) {
        me.deleteAccount(currentUser.load(jwt));
        return ResponseEntity.noContent().build();
    }
}
