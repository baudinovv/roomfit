package kz.roomfit.safety;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface BlockRepository extends JpaRepository<Block, Long> {

    Optional<Block> findByBlockerIdAndBlockedId(Long blockerId, Long blockedId);

    List<Block> findByBlockerId(Long blockerId);

    List<Block> findByBlockedId(Long blockedId);

    /** Users hidden from {@code userId}: blocked by them or blocking them. */
    default Set<Long> hiddenFor(Long userId) {
        Set<Long> ids = new HashSet<>();
        findByBlockerId(userId).forEach(b -> ids.add(b.getBlockedId()));
        findByBlockedId(userId).forEach(b -> ids.add(b.getBlockerId()));
        return ids;
    }

    default boolean eitherBlocked(Long u1, Long u2) {
        return findByBlockerIdAndBlockedId(u1, u2).isPresent() || findByBlockerIdAndBlockedId(u2, u1).isPresent();
    }

    @Modifying
    @Query("delete from Block b where b.blockerId = :userId or b.blockedId = :userId")
    void deleteAllInvolving(Long userId);
}
