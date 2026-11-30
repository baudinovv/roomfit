package kz.roomfit.auth;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface VerificationCodeRepository extends JpaRepository<VerificationCode, Long> {

    Optional<VerificationCode> findFirstByEmailAndUsedFalseOrderByCreatedAtDesc(String email);

    @Modifying
    @Query("update VerificationCode v set v.used = true where v.email = :email and v.used = false")
    void invalidateAll(String email);

    @Modifying
    @Query("delete from VerificationCode v where v.email = :email")
    void deleteByEmail(String email);
}
