package kz.roomfit.auth;

import kz.roomfit.config.RoomfitProperties;
import kz.roomfit.user.User;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class TokenService {

    private final JwtEncoder encoder;
    private final RoomfitProperties props;

    public TokenService(JwtEncoder encoder, RoomfitProperties props) {
        this.encoder = encoder;
        this.props = props;
    }

    public String issue(User user) {
        List<String> roles = new ArrayList<>(List.of("STUDENT"));
        if (user.isAdmin()) roles.add("ADMIN");
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("roomfit")
                .subject(String.valueOf(user.getId()))
                .issuedAt(now)
                .expiresAt(now.plus(Duration.ofDays(props.tokenTtlDays())))
                .claim("roles", roles)
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }
}
