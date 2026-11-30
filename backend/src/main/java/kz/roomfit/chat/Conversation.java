package kz.roomfit.chat;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/** One conversation per pair of students; userA always has the smaller id. */
@Entity
@Table(name = "conversations", uniqueConstraints = @UniqueConstraint(columnNames = {"user_a", "user_b"}))
@Getter
@Setter
@NoArgsConstructor
public class Conversation {

    public enum Origin { MATCH, LISTING }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_a", nullable = false)
    private Long userA;

    @Column(name = "user_b", nullable = false)
    private Long userB;

    @Enumerated(EnumType.STRING)
    private Origin origin;

    /** The listing the chat started from, if any. */
    private Long listingId;

    private Instant createdAt;
    private Instant lastMessageAt;

    public Conversation(Long u1, Long u2, Origin origin) {
        this.userA = Math.min(u1, u2);
        this.userB = Math.max(u1, u2);
        this.origin = origin;
        this.createdAt = Instant.now();
        this.lastMessageAt = this.createdAt;
    }

    public boolean involves(Long userId) {
        return userA.equals(userId) || userB.equals(userId);
    }

    public Long otherThan(Long userId) {
        return userA.equals(userId) ? userB : userA;
    }
}
