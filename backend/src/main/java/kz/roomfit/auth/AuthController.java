package kz.roomfit.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import kz.roomfit.user.UserDtos;
import org.springframework.web.bind.annotation.*;

import java.util.Collection;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService auth;
    private final UniversityDirectory universities;

    public AuthController(AuthService auth, UniversityDirectory universities) {
        this.auth = auth;
        this.universities = universities;
    }

    public record CodeRequest(@NotBlank @Email String email) {}

    /** devCode is filled only in dev mode so the demo works without a mail server. */
    public record CodeResponse(boolean sent, String devCode) {}

    public record VerifyRequest(@NotBlank @Email String email, @NotBlank String code, boolean consent) {}

    public record VerifyResponse(String token, UserDtos.Me user, boolean isNew) {}

    @PostMapping("/request-code")
    public CodeResponse requestCode(@Valid @RequestBody CodeRequest req) {
        return new CodeResponse(true, auth.requestCode(req.email()));
    }

    @PostMapping("/verify")
    public VerifyResponse verify(@Valid @RequestBody VerifyRequest req) {
        var r = auth.verify(req.email(), req.code(), req.consent());
        return new VerifyResponse(r.token(), UserDtos.Me.of(r.user()), r.isNew());
    }

    @GetMapping("/universities")
    public Collection<String> universities() {
        return universities.all().keySet();
    }
}
