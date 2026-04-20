package com.auth.service;

import com.auth.dto.AuthResponse;
import com.auth.dto.LoginRequest;
import com.auth.dto.SignupRequest;
import com.auth.entity.OtpCode;
import com.auth.entity.OtpPurpose;
import com.auth.entity.User;
import com.auth.exception.BadRequestException;
import com.auth.exception.ConflictException;
import com.auth.exception.UnauthorizedException;
import com.auth.repository.UserRepository;
import com.auth.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final OtpService otpService;
    private final EmailService emailService;
    private final UserService userService;
    private final JwtService jwtService;

    @Transactional
    public void signup(SignupRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw new ConflictException("Email already exists");
        }
        if (userRepository.existsByUsernameIgnoreCase(request.getUsername())) {
            throw new ConflictException("Username already exists");
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setUsername(request.getUsername().trim());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setDateOfBirth(request.getDateOfBirth());
        user.setEmailVerified(false);
        userRepository.save(user);

        String otp = otpService.issueOtp(user, OtpPurpose.SIGNUP);
        emailService.sendSignupOtp(user.getEmail(), user.getName(), otp, otpService.getOtpExpirationMinutes());
    }

    @Transactional
    public void verifySignupOtp(String email, String otp) {
        User user = userService.findByEmail(email);

        if (user.isEmailVerified()) {
            throw new BadRequestException("Email already verified");
        }

        OtpCode otpCode = otpService.requireValidOtp(user, OtpPurpose.SIGNUP, otp);
        user.setEmailVerified(true);
        userRepository.save(user);
        otpService.consume(otpCode);
    }

    @Transactional
    public void resendSignupOtp(String email) {
        User user = userService.findByEmail(email);

        if (user.isEmailVerified()) {
            throw new BadRequestException("Email already verified");
        }

        otpService.enforceResendPolicy(user, OtpPurpose.SIGNUP);
        String otp = otpService.issueOtp(user, OtpPurpose.SIGNUP);
        emailService.sendSignupOtp(user.getEmail(), user.getName(), otp, otpService.getOtpExpirationMinutes());
    }

    public AuthResponse login(LoginRequest request) {
        User user = userService.findByUsernameOrEmail(request.getIdentifier());

        if (!user.isEmailVerified()) {
            throw new UnauthorizedException("Please verify your email before login");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid credentials");
        }

        String token = jwtService.generateToken(user);
        return AuthResponse.builder()
                .token(token)
                .expiresInMs(jwtService.getExpirationMs())
                .user(userService.toProfile(user))
                .build();
    }
}
