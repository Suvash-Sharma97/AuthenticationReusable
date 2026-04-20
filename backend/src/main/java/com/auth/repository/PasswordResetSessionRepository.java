package com.auth.repository;

import com.auth.entity.PasswordResetSession;
import com.auth.entity.User;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordResetSessionRepository extends JpaRepository<PasswordResetSession, Long> {

    Optional<PasswordResetSession> findTopByUserAndUsedFalseAndExpiresAtAfterOrderByCreatedAtDesc(User user, Instant now);
}
