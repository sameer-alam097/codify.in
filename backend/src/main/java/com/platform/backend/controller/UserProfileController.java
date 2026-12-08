package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.ChangePasswordRequest;
import com.platform.backend.dto.UpdateProfileRequest;
import com.platform.backend.dto.UserProfileSummary;
import com.platform.backend.entity.Avatar;
import com.platform.backend.entity.User;
import com.platform.backend.repository.AvatarRepository;
import com.platform.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserProfileController {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AvatarRepository avatarRepository;

    public UserProfileController(UserRepository userRepository, PasswordEncoder passwordEncoder,
                                 AvatarRepository avatarRepository) {
        this.userRepository = userRepository;
        this.avatarRepository = avatarRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private UserProfileSummary toProfileSummary(User user) {
        // avatarUrl stays null when the avatar was hidden or deleted (frontend shows "no longer available")
        String avatarUrl = null;
        if (user.getAvatarId() != null) {
            Avatar avatar = avatarRepository.findById(user.getAvatarId()).orElse(null);
            if (avatar != null && avatar.isVisible()) {
                avatarUrl = avatar.getUrl();
            }
        }

        return new UserProfileSummary(
                user.getId(), user.getName(), user.getEmail(), user.getRole().name(), user.getCreatedAt(),
                user.getMobileNumber(), user.getCollegeName(), user.getDegree(), user.getSkills(),
                user.getGithubLink(), user.getLinkedinLink(), user.getBio(),
                user.getAvatarId(), avatarUrl
        );
    }

    // Get one user's full profile info (used by Profile page)
    @GetMapping("/profile/{email}")
    public ApiResponse<UserProfileSummary> getProfile(@PathVariable String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ApiResponse.success("Profile fetched", toProfileSummary(user));
    }

    // Update profile details (everything except email, which stays fixed)
    @PutMapping("/profile")
    public ApiResponse<UserProfileSummary> updateProfile(@RequestBody UpdateProfileRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setName(request.getName());
        user.setMobileNumber(request.getMobileNumber());
        user.setCollegeName(request.getCollegeName());
        user.setDegree(request.getDegree());
        user.setSkills(request.getSkills());
        user.setGithubLink(request.getGithubLink());
        user.setLinkedinLink(request.getLinkedinLink());
        user.setBio(request.getBio());

        User updatedUser = userRepository.save(user);

        return ApiResponse.success("Profile updated successfully", toProfileSummary(updatedUser));
    }

    // Change password (used by Settings page)
    @PostMapping("/change-password")
    public ApiResponse<String> changePassword(@RequestBody ChangePasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean oldPasswordMatches = passwordEncoder.matches(request.getOldPassword(), user.getPassword());

        if (!oldPasswordMatches) {
            return ApiResponse.error("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return ApiResponse.success("Password changed successfully", null);
    }
}
