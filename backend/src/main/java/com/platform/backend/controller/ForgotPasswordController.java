package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.ForgotPasswordRequest;
import com.platform.backend.dto.ResetPasswordRequest;
import com.platform.backend.entity.User;
import com.platform.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Random;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class ForgotPasswordController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public ForgotPasswordController(UserRepository userRepository, PasswordEncoder passwordEncoder, JavaMailSender mailSender) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
    }

    // Step 1: user enters their email, we generate an OTP and email it to them
    @PostMapping("/forgot-password")
    public ApiResponse<String> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail()).orElse(null);

        if (user == null) {
            // Don't reveal whether the email exists — just say it was sent
            return ApiResponse.success("If that email is registered, an OTP has been sent.", null);
        }

        String otp = generateOtp();
        user.setResetOtp(otp);
        user.setResetOtpExpiry(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        sendOtpEmail(user.getEmail(), otp);

        return ApiResponse.success("If that email is registered, an OTP has been sent.", null);
    }

    // Step 2: user enters the OTP + new password, we verify and update
    @PostMapping("/reset-password")
    public ApiResponse<String> resetPassword(@RequestBody ResetPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail()).orElse(null);

        if (user == null || user.getResetOtp() == null) {
            return ApiResponse.error("Invalid or expired OTP");
        }

        boolean otpMatches = user.getResetOtp().equals(request.getOtp());
        boolean notExpired = user.getResetOtpExpiry() != null && user.getResetOtpExpiry().isAfter(LocalDateTime.now());

        if (!otpMatches || !notExpired) {
            return ApiResponse.error("Invalid or expired OTP");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetOtp(null);
        user.setResetOtpExpiry(null);
        userRepository.save(user);

        return ApiResponse.success("Password reset successfully", null);
    }

    private String generateOtp() {
        int number = 100000 + new Random().nextInt(900000); // always 6 digits
        return String.valueOf(number);
    }

    private void sendOtpEmail(String toEmail, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject("Codify — Password Reset OTP");
        message.setText("Your OTP to reset your Codify password is: " + otp +
                "\n\nThis code expires in 10 minutes. If you didn't request this, you can ignore this email.");
        mailSender.send(message);
    }
}
