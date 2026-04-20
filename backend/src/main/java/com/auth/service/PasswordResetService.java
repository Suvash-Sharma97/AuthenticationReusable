package com.auth.service;

import com.auth.dto.ResetTokenResponse;
import com.auth.entity.OtpCode;
import com.auth.entity.OtpPurpose;
import com.auth.entity.PasswordResetSession;
import com.auth.entity.User;
import com.auth.exception.BadRequestException;
import com.auth.repository.PasswordResetSessionRepository;
import com.auth.repository.UserRepository;
import com.auth.util.HashUtil;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private final UserRepository userRepository;
    private final OtpService otpService;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetSessionRepository resetSessionRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${app.reset.session-expiration-minutes}")
    private long resetSessionExpirationMinutes;

    @Transactional
    public void startForgotPassword(String email) {
        userRepository.findByEmailIgnoreCase(email)
                .ifPresent(user -> {
                    otpService.enforceResendPolicy(user, OtpPurpose.PASSWORD_RESET);
                    String otp = otpService.issueOtp(user, OtpPurpose.PASSWORD_RESET);
                    emailService.sendPasswordResetOtp(user.getEmail(), user.getName(), otp, otpService.getOtpExpirationMinutes());
                });
    }

    @Transactional
    public ResetTokenResponse verifyResetOtp(String email, String otp) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadRequestException("Invalid email or OTP"));

        OtpCode otpCode = otpService.requireValidOtp(user, OtpPurpose.PASSWORD_RESET, otp);
        otpService.markVerified(otpCode);
        otpService.consume(otpCode);

        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        String resetToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        PasswordResetSession session = new PasswordResetSession();
        session.setUser(user);
        session.setTokenHash(HashUtil.sha256Hex(resetToken));
        session.setExpiresAt(Instant.now().plus(resetSessionExpirationMinutes, ChronoUnit.MINUTES));
        session.setUsed(false);
        resetSessionRepository.save(session);

        return ResetTokenResponse.builder()
                .resetToken(resetToken)
                .build();
    }

    @Transactional
    public void resetPassword(String email, String resetToken, String newPassword) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadRequestException("Invalid reset request"));

        PasswordResetSession session = resetSessionRepository
                .findTopByUserAndUsedFalseAndExpiresAtAfterOrderByCreatedAtDesc(user, Instant.now())
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset token"));

        if (!session.getTokenHash().equals(HashUtil.sha256Hex(resetToken))) {
            throw new BadRequestException("Invalid or expired reset token");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        session.setUsed(true);
        resetSessionRepository.save(session);

        otpService.invalidateActiveOtps(user, OtpPurpose.PASSWORD_RESET);
    }
}
