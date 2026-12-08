package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.AvatarRequest;
import com.platform.backend.dto.AvatarResponse;
import com.platform.backend.dto.SetAvatarRequest;
import com.platform.backend.entity.Avatar;
import com.platform.backend.entity.User;
import com.platform.backend.repository.AvatarRepository;
import com.platform.backend.repository.UserRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class AvatarController {
    private final AvatarRepository avatarRepository;
    private final UserRepository userRepository;

    public AvatarController(AvatarRepository avatarRepository, UserRepository userRepository) {
        this.avatarRepository = avatarRepository;
        this.userRepository = userRepository;
    }

    private AvatarResponse toResponse(Avatar avatar) {
        return new AvatarResponse(avatar.getId(), avatar.getLabel(), avatar.getUrl(), avatar.isVisible(),
                userRepository.countByAvatarId(avatar.getId()));
    }

    private boolean isValidUrl(String url) {
        return url != null && (url.startsWith("https://") || url.startsWith("http://") || url.startsWith("data:image/"));
    }

    // Users: avatars the admin made visible
    @GetMapping("/avatars")
    public ApiResponse<List<AvatarResponse>> getVisibleAvatars() {
        List<AvatarResponse> list = avatarRepository.findAllByVisibleTrueOrderByIdAsc().stream()
                .map(a -> new AvatarResponse(a.getId(), a.getLabel(), a.getUrl(), true, null))
                .collect(Collectors.toList());
        return ApiResponse.success("Avatars fetched", list);
    }

    // Admin: every avatar with how many users use it
    @GetMapping("/admin/avatars")
    public ApiResponse<List<AvatarResponse>> getAllAvatars() {
        List<AvatarResponse> list = avatarRepository.findAllByOrderByIdDesc().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
        return ApiResponse.success("Avatars fetched", list);
    }

    // Admin: add an avatar from an image link
    @PostMapping("/admin/avatars")
    public ApiResponse<AvatarResponse> createAvatar(@RequestBody AvatarRequest request) {
        String url = request.getUrl() == null ? "" : request.getUrl().trim();
        if (!isValidUrl(url)) {
            return ApiResponse.error("Enter a valid image link (starting with http:// or https://)");
        }

        String label = request.getLabel() == null ? "" : request.getLabel().trim();
        if (label.isEmpty()) {
            return ApiResponse.error("Give the avatar a name");
        }

        Avatar avatar = new Avatar();
        avatar.setUrl(url);
        avatar.setLabel(label);
        avatar.setVisible(request.getVisible() == null || request.getVisible());
        avatar.setCreatedAt(LocalDateTime.now());

        return ApiResponse.success("Avatar added", toResponse(avatarRepository.save(avatar)));
    }

    // Admin: show/hide and/or rename
    @PutMapping("/admin/avatars/{id}")
    public ApiResponse<AvatarResponse> updateAvatar(@PathVariable Long id, @RequestBody AvatarRequest request) {
        Avatar avatar = avatarRepository.findById(id).orElse(null);
        if (avatar == null) {
            return ApiResponse.error("Avatar not found");
        }

        if (request.getVisible() != null) {
            avatar.setVisible(request.getVisible());
        }
        if (request.getLabel() != null) {
            String label = request.getLabel().trim();
            if (label.isEmpty()) {
                return ApiResponse.error("Give the avatar a name");
            }
            avatar.setLabel(label);
        }

        return ApiResponse.success("Avatar updated", toResponse(avatarRepository.save(avatar)));
    }

    // Admin: delete. Users who had it go back to their initial.
    @Transactional
    @DeleteMapping("/admin/avatars/{id}")
    public ApiResponse<String> deleteAvatar(@PathVariable Long id) {
        if (!avatarRepository.existsById(id)) {
            return ApiResponse.error("Avatar not found");
        }

        userRepository.clearAvatar(id);
        avatarRepository.deleteById(id);
        return ApiResponse.success("Avatar deleted", null);
    }

    // User: pick an avatar (avatarId null = back to the initial letter)
    @PutMapping("/users/avatar")
    public ApiResponse<AvatarResponse> setMyAvatar(@RequestBody SetAvatarRequest request) {
        User user = userRepository.findByEmail(request.getEmail()).orElse(null);
        if (user == null) {
            return ApiResponse.error("User not found");
        }

        if (request.getAvatarId() == null) {
            user.setAvatarId(null);
            userRepository.save(user);
            return ApiResponse.success("Avatar cleared", null);
        }

        Avatar avatar = avatarRepository.findById(request.getAvatarId()).orElse(null);
        if (avatar == null || !avatar.isVisible()) {
            return ApiResponse.error("That avatar is no longer available");
        }

        user.setAvatarId(avatar.getId());
        userRepository.save(user);
        return ApiResponse.success("Avatar updated",
                new AvatarResponse(avatar.getId(), avatar.getLabel(), avatar.getUrl(), avatar.isVisible(), null));
    }
}
