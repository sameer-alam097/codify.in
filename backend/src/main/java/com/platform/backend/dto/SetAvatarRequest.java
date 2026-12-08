package com.platform.backend.dto;

public class SetAvatarRequest {
    private String email;
    private Long avatarId;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Long getAvatarId() { return avatarId; }
    public void setAvatarId(Long avatarId) { this.avatarId = avatarId; }
}
