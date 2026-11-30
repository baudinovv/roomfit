package kz.roomfit.auth;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "verification_codes", indexes = @Index(columnList = "email"))
@Getter
@Setter
@NoArgsConstructor
public class VerificationCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String email;

    /** SHA-256 of the 6-digit code; the plain code is never stored. */
    @Column(nullable = false)
    private String codeHash;

    private Instant createdAt;
    private Instant expiresAt;
    private int attempts;
    private boolean used;
}
