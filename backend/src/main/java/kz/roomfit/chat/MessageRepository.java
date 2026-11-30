package kz.roomfit.chat;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findTop200ByConversationIdAndIdGreaterThanOrderByIdAsc(Long conversationId, Long afterId);

    Optional<Message> findFirstByConversationIdOrderByIdDesc(Long conversationId);

    @Modifying
    @Query("delete from Message m where m.conversationId in :conversationIds")
    void deleteByConversationIds(Collection<Long> conversationIds);
}
