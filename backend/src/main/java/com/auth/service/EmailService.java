package com.auth.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromEmail;

    public void sendSignupOtp(String toEmail, String name, String otp, long expiryMinutes) {
        String subject = "Verify your account";
        String body = "Hello " + name + ",\n\n"
                + "Your account verification OTP is: " + otp + "\n"
                + "This code expires in " + expiryMinutes + " minutes.\n\n"
                + "If you did not request this, please ignore this message.";
        sendEmail(toEmail, subject, body);
    }

    public void sendPasswordResetOtp(String toEmail, String name, String otp, long expiryMinutes) {
        String subject = "Password reset OTP";
        String body = "Hello " + name + ",\n\n"
                + "Your password reset OTP is: " + otp + "\n"
                + "This code expires in " + expiryMinutes + " minutes.\n\n"
                + "If you did not request a password reset, please secure your account.";
        sendEmail(toEmail, subject, body);
    }

    private void sendEmail(String toEmail, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject(subject);
        message.setText(body);
        mailSender.send(message);
    }
}
