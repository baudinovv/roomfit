package kz.roomfit.match;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface MatchActionRepository extends JpaRepository<MatchAction, Long> {

    Optional<MatchAction> findByFromUserIdAndToUserId(Long fromUserId, Long toUserId);

    List<MatchAction> findByFromUserId(Long fromUserId);

    List<MatchAction> findByToUserIdAndDecision(Long toUserId, MatchAction.Decision decision);

    @Modifying
    @Query("delete from MatchAction a where a.fromUserId = :userId or a.toUserId = :userId")
    void deleteAllInvolving(Long userId);
}
