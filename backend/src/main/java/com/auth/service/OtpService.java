package com.auth.service;

import com.auth.entity.OtpCode;
import com.auth.entity.OtpPurpose;
import com.auth.entity.User;
import com.auth.exception.BadRequestException;
import com.auth.exception.TooManyRequestsException;
import com.auth.repository.OtpCodeRepository;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class OtpService {

    private final OtpCodeRepository otpCodeRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom random = new SecureRandom();

    @Value("${app.otp.expiration-minutes}")
    private long otpExpirationMinutes;

    @Value("${app.otp.max-attempts}")
    private int otpMaxAttempts;

    @Value("${app.otp.resend-cooldown-seconds}")
    private long resendCooldownSeconds;

    @Value("${app.otp.max-resend-per-window}")
    private int maxResendPerWindow;

    @Value("${app.otp.resend-window-minutes}")
    private long resendWindowMinutes;

    public long getOtpExpirationMinutes() {
        return otpExpirationMinutes;
    }

    @Transactional
    public String issueOtp(User user, OtpPurpose purpose) {
        invalidateActiveOtps(user, purpose);

        String otp = String.format("%06d", random.nextInt(1_000_000));
        OtpCode otpCode = new OtpCode();
        otpCode.setUser(user);
        otpCode.setPurpose(purpose);
        otpCode.setOtpHash(passwordEncoder.encode(otp));
        otpCode.setExpiresAt(Instant.now().plus(otpExpirationMinutes, ChronoUnit.MINUTES));
        otpCode.setAttempts(0);
        otpCode.setResendCount(0);
        otpCode.setConsumed(false);
        otpCode.setVerified(false);
        otpCode.setLastSentAt(Instant.now());
        otpCodeRepository.save(otpCode);
        return otp;
    }

    public OtpCode requireValidOtp(User user, OtpPurpose purpose, String otp) {
        OtpCode otpCode = otpCodeRepository.findTopByUserAndPurposeAndConsumedFalseOrderByCreatedAtDesc(user, purpose)
                .orElseThrow(() -> new BadRequestException("Invalid OTP"));

        if (Instant.now().isAfter(otpCode.getExpiresAt())) {
            otpCode.setConsumed(true);
            otpCodeRepository.save(otpCode);
            throw new BadRequestException("OTP expired");
        }

        if (otpCode.getAttempts() >= otpMaxAttempts) {
            otpCode.setConsumed(true);
            otpCodeRepository.save(otpCode);
            throw new BadRequestException("OTP attempt limit exceeded");
        }

        if (!passwordEncoder.matches(otp, otpCode.getOtpHash())) {
            otpCode.setAttempts(otpCode.getAttempts() + 1);
            if (otpCode.getAttempts() >= otpMaxAttempts) {
                otpCode.setConsumed(true);
            }
            otpCodeRepository.save(otpCode);
            throw new BadRequestException("Invalid OTP");
        }

        return otpCode;
    }

    public void enforceResendPolicy(User user, OtpPurpose purpose) {
        Instant now = Instant.now();
        OtpCode latest = otpCodeRepository.findTopByUserAndPurposeAndConsumedFalseOrderByCreatedAtDesc(user, purpose)
                .orElse(null);

        if (latest != null && now.isBefore(latest.getLastSentAt().plusSeconds(resendCooldownSeconds))) {
            throw new TooManyRequestsException("Please wait before requesting another OTP");
        }

        long requestsInWindow = otpCodeRepository.countByUserAndPurposeAndCreatedAtAfter(
                user, purpose, now.minus(resendWindowMinutes, ChronoUnit.MINUTES));

        if (requestsInWindow >= maxResendPerWindow) {
            throw new TooManyRequestsException("OTP resend limit reached. Try again later");
        }
    }

    @Transactional
    public void consume(OtpCode otpCode) {
        otpCode.setConsumed(true);
        otpCodeRepository.save(otpCode);
    }

    @Transactional
    public void markVerified(OtpCode otpCode) {
        otpCode.setVerified(true);
        otpCodeRepository.save(otpCode);
    }

    @Transactional
    public void invalidateActiveOtps(User user, OtpPurpose purpose) {
        List<OtpCode> active = otpCodeRepository.findByUserAndPurposeAndConsumedFalse(user, purpose);
        active.forEach(otp -> otp.setConsumed(true));
        otpCodeRepository.saveAll(active);
    }
}
