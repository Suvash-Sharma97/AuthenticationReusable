package com.auth.repository;

import com.auth.entity.OtpCode;
import com.auth.entity.OtpPurpose;
import com.auth.entity.User;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OtpCodeRepository extends JpaRepository<OtpCode, Long> {

    Optional<OtpCode> findTopByUserAndPurposeAndConsumedFalseOrderByCreatedAtDesc(User user, OtpPurpose purpose);

    long countByUserAndPurposeAndCreatedAtAfter(User user, OtpPurpose purpose, Instant after);

    List<OtpCode> findByUserAndPurposeAndConsumedFalse(User user, OtpPurpose purpose);
}
