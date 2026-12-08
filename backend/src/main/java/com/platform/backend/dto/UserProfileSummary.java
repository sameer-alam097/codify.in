package com.platform.backend.dto;

import java.time.LocalDateTime;

public class UserProfileSummary {
    private Long id;
    private String name;
    private String email;
    private String role;
    private LocalDateTime createdAt;
    private String mobileNumber;
    private String collegeName;
    private String degree;
    private String skills;
    private String githubLink;
    private String linkedinLink;
    private String bio;
    private Long avatarId;
    private String avatarUrl;

    public UserProfileSummary(Long id, String name, String email, String role, LocalDateTime createdAt,
                               String mobileNumber, String collegeName, String degree, String skills,
                               String githubLink, String linkedinLink, String bio,
                               Long avatarId, String avatarUrl) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.createdAt = createdAt;
        this.mobileNumber = mobileNumber;
        this.collegeName = collegeName;
        this.degree = degree;
        this.skills = skills;
        this.githubLink = githubLink;
        this.linkedinLink = linkedinLink;
        this.bio = bio;
        this.avatarId = avatarId;
        this.avatarUrl = avatarUrl;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public String getCollegeName() {
        return collegeName;
    }

    public String getDegree() {
        return degree;
    }

    public String getSkills() {
        return skills;
    }

    public String getGithubLink() {
        return githubLink;
    }

    public String getLinkedinLink() {
        return linkedinLink;
    }

    public String getBio() {
        return bio;
    }

    public Long getAvatarId() {
        return avatarId;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }
}
