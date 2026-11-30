package kz.roomfit.user;

import kz.roomfit.common.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {

    private final UserRepository users;

    public CurrentUser(UserRepository users) {
        this.users = users;
    }

    public static Long id(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    /** Loads the caller; a token of a deleted account is rejected with 401. */
    public User load(Jwt jwt) {
        return users.findById(id(jwt))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "ACCOUNT_GONE", "Account not found"));
    }
}
