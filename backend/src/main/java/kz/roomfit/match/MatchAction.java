package kz.roomfit.match;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/** What one student decided about a suggested match: "Introduce us" or "Skip", plus the explanation rating. */
@Entity
@Table(name = "match_actions", uniqueConstraints = @UniqueConstraint(columnNames = {"from_user_id", "to_user_id"}))
@Getter
@Setter
@NoArgsConstructor
public class MatchAction {

    public enum Decision { INTRO, SKIP }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "from_user_id", nullable = false)
    private Long fromUserId;

    @Column(name = "to_user_id", nullable = false)
    private Long toUserId;

    @Enumerated(EnumType.STRING)
    private Decision decision;

    /** "Was this explanation useful?" 1-5; a pilot success metric. */
    private Integer explanationRating;

    private Instant updatedAt;

    public MatchAction(Long fromUserId, Long toUserId) {
        this.fromUserId = fromUserId;
        this.toUserId = toUserId;
    }
}
