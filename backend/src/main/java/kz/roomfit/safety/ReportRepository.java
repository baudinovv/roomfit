package kz.roomfit.safety;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {

    List<Report> findByResolvedFalseOrderByCreatedAtDesc();

    /** Reports the user filed are removed with the account; reports against them are kept for moderation. */
    @Modifying
    @Query("delete from Report r where r.reporterId = :userId")
    void deleteByReporter(Long userId);
}
