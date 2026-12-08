package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.GoogleAuthRequest;
import com.platform.backend.dto.LoginRequest;
import com.platform.backend.dto.LoginResponse;
import com.platform.backend.dto.RegisterRequest;
import com.platform.backend.entity.User;
import com.platform.backend.exception.InvalidCredentialsException;
import com.platform.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {
    private final UserService userService;
    private final RestTemplate restTemplate;

    @Value("${google.client-id:}")
    private String googleClientId;

    public AuthController(UserService userService, RestTemplate restTemplate) {
        this.userService = userService;
        this.restTemplate = restTemplate;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Object>> register(@Valid @RequestBody RegisterRequest request) {
        User savedUser = userService.registerUser(request);

        Map<String, Object> responseData = new HashMap<>();
        responseData.put("id", savedUser.getId());
        responseData.put("name", savedUser.getName());
        responseData.put("email", savedUser.getEmail());
        responseData.put("role", savedUser.getRole());

        ApiResponse<Object> response = ApiResponse.success(
            "User registered successfully",
            responseData
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        LoginResponse loginResponse = userService.loginUser(request);

        ApiResponse<LoginResponse> response = ApiResponse.success(
            "Login successful",
            loginResponse
        );

        return ResponseEntity.ok(response);
    }

    // Called by the Google Sign-In button on the frontend with the ID token
    // ("credential") Google Identity Services hands back after the user picks
    // an account. We verify that token directly with Google, then log the
    // person in (creating an account on their first Google sign-in).
    @PostMapping("/google")
    public ResponseEntity<ApiResponse<LoginResponse>> googleAuth(@RequestBody GoogleAuthRequest request) {
        if (request.getCredential() == null || request.getCredential().isBlank()) {
            throw new InvalidCredentialsException("Missing Google credential");
        }

        String tokenInfoUrl = "https://oauth2.googleapis.com/tokeninfo?id_token=" + request.getCredential();

        Map<String, Object> tokenInfo;
        try {
            tokenInfo = restTemplate.getForObject(tokenInfoUrl, Map.class);
        } catch (Exception e) {
            throw new InvalidCredentialsException("Could not verify Google sign-in — please try again");
        }

        if (tokenInfo == null || !tokenInfo.containsKey("email")) {
            throw new InvalidCredentialsException("Invalid Google sign-in");
        }

        if (googleClientId != null && !googleClientId.isBlank()) {
            Object audience = tokenInfo.get("aud");
            if (audience == null || !googleClientId.equals(audience.toString())) {
                throw new InvalidCredentialsException("This Google sign-in wasn't issued for this app");
            }
        }

        boolean emailVerified = "true".equals(String.valueOf(tokenInfo.get("email_verified")));
        if (!emailVerified) {
            throw new InvalidCredentialsException("Your Google email isn't verified");
        }

        String email = String.valueOf(tokenInfo.get("email"));
        String name = tokenInfo.getOrDefault("name", email).toString();

        LoginResponse loginResponse = userService.loginOrRegisterWithGoogle(email, name);

        ApiResponse<LoginResponse> response = ApiResponse.success("Google sign-in successful", loginResponse);
        return ResponseEntity.ok(response);
    }
}
