package kz.roomfit.auth;

import kz.roomfit.common.ApiException;
import kz.roomfit.config.RoomfitProperties;
import kz.roomfit.user.User;
import kz.roomfit.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;

@Service
public class AuthService {

    private static final Duration CODE_TTL = Duration.ofMinutes(10);
    private static final Duration RESEND_DELAY = Duration.ofSeconds(30);
    private static final int MAX_ATTEMPTS = 5;

    private final SecureRandom random = new SecureRandom();
    private final VerificationCodeRepository codes;
    private final UserRepository users;
    private final UniversityDirectory universities;
    private final CodeSender sender;
    private final TokenService tokens;
    private final RoomfitProperties props;

    public AuthService(VerificationCodeRepository codes, UserRepository users, UniversityDirectory universities,
                       CodeSender sender, TokenService tokens, RoomfitProperties props) {
        this.codes = codes;
        this.users = users;
        this.universities = universities;
        this.sender = sender;
        this.tokens = tokens;
        this.props = props;
    }

    /** @return the plain code in dev mode (so the app can show it), otherwise null. */
    @Transactional
    public String requestCode(String rawEmail) {
        String email = normalize(rawEmail);
        if (universities.universityFor(email).isEmpty()) {
            throw ApiException.badRequest("NOT_UNIVERSITY_EMAIL", "Use your university e-mail");
        }
        codes.findFirstByEmailAndUsedFalseOrderByCreatedAtDesc(email).ifPresent(last -> {
            if (last.getCreatedAt().plus(RESEND_DELAY).isAfter(Instant.now())) {
                throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "TOO_SOON", "Wait 30 seconds before asking for a new code");
            }
        });
        codes.invalidateAll(email);

        String code = String.format("%06d", random.nextInt(1_000_000));
        VerificationCode vc = new VerificationCode();
        vc.setEmail(email);
        vc.setCodeHash(hash(code));
        vc.setCreatedAt(Instant.now());
        vc.setExpiresAt(Instant.now().plus(CODE_TTL));
        codes.save(vc);

        sender.send(email, code);
        return props.devMode() ? code : null;
    }

    public record LoginResult(String token, User user, boolean isNew) {}

    /** noRollbackFor: a wrong attempt must still be counted even though we throw. */
    @Transactional(noRollbackFor = ApiException.class)
    public LoginResult verify(String rawEmail, String code, boolean consent) {
        String email = normalize(rawEmail);
        var existing = users.findByEmailIgnoreCase(email);
        boolean isNew = existing.isEmpty();
        if (isNew && !consent) {
            throw ApiException.badRequest("CONSENT_REQUIRED", "Consent is required to create an account");
        }

        VerificationCode vc = codes.findFirstByEmailAndUsedFalseOrderByCreatedAtDesc(email)
                .orElseThrow(() -> ApiException.badRequest("CODE_INVALID", "Request a new code"));
        if (vc.getExpiresAt().isBefore(Instant.now()) || vc.getAttempts() >= MAX_ATTEMPTS) {
            vc.setUsed(true);
            throw ApiException.badRequest("CODE_EXPIRED", "The code has expired, request a new one");
        }
        if (!MessageDigest.isEqual(hash(code.trim()).getBytes(), vc.getCodeHash().getBytes())) {
            vc.setAttempts(vc.getAttempts() + 1);
            throw ApiException.badRequest("CODE_INVALID", "Wrong code");
        }
        vc.setUsed(true);

        User user = existing.orElseGet(() -> {
            User u = new User(email, universities.universityFor(email).orElseThrow());
            u.setConsentAt(Instant.now());
            return u;
        });
        user.setAdmin(props.isAdmin(email));
        user = users.save(user);
        return new LoginResult(tokens.issue(user), user, isNew);
    }

    private static String normalize(String email) {
        if (email == null) throw ApiException.badRequest("VALIDATION", "E-mail is required");
        return email.trim().toLowerCase();
    }

    private static String hash(String code) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(code.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
