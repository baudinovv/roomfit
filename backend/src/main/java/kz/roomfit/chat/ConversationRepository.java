package kz.roomfit.chat;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    Optional<Conversation> findByUserAAndUserB(Long userA, Long userB);

    default Optional<Conversation> findBetween(Long u1, Long u2) {
        return findByUserAAndUserB(Math.min(u1, u2), Math.max(u1, u2));
    }

    @Query("select c from Conversation c where c.userA = :userId or c.userB = :userId order by c.lastMessageAt desc")
    List<Conversation> findAllInvolving(Long userId);

    @Modifying
    @Query("delete from Conversation c where c.userA = :userId or c.userB = :userId")
    void deleteAllInvolving(Long userId);
}
