package com.platform.backend.service.impl;

import com.platform.backend.dto.LoginRequest;
import com.platform.backend.dto.LoginResponse;
import com.platform.backend.dto.RegisterRequest;
import com.platform.backend.entity.Role;
import com.platform.backend.entity.User;
import com.platform.backend.exception.InvalidCredentialsException;
import com.platform.backend.exception.UserAlreadyExistsException;
import com.platform.backend.jwt.JwtUtil;
import com.platform.backend.repository.UserRepository;
import com.platform.backend.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private final JwtUtil jwtUtil;

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public User registerUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new UserAlreadyExistsException(
                "An account with this email already exists"
            );
        }

        String hashedPassword = passwordEncoder.encode(request.getPassword());

        User newUser = new User(
            request.getName(),
            request.getEmail(),
            hashedPassword,
            Role.USER,
            LocalDateTime.now()
        );

        return userRepository.save(newUser);
    }

    @Override
    public LoginResponse loginUser(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        boolean passwordMatches = passwordEncoder.matches(request.getPassword(), user.getPassword());

        if (!passwordMatches) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

        return new LoginResponse(token, user.getRole().name(), user.getName(), user.getEmail());
    }

    @Override
    public LoginResponse loginOrRegisterWithGoogle(String email, String name) {
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            // Google-authenticated accounts never log in with a password, so this
            // hash is just a random placeholder to satisfy the NOT NULL column —
            // it can never actually be matched against by the normal login flow.
            String unusablePassword = passwordEncoder.encode(UUID.randomUUID().toString());
            User newUser = new User(name, email, unusablePassword, Role.USER, LocalDateTime.now());
            return userRepository.save(newUser);
        });

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new LoginResponse(token, user.getRole().name(), user.getName(), user.getEmail());
    }
}
