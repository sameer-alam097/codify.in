package com.platform.backend.dto;

public class AvatarResponse {
    private Long id;
    private String label;
    private String url;
    private Boolean visible;
    private Long users;

    public AvatarResponse(Long id, String label, String url, Boolean visible, Long users) {
        this.id = id;
        this.label = label;
        this.url = url;
        this.visible = visible;
        this.users = users;
    }

    public Long getId() { return id; }
    public String getLabel() { return label; }
    public String getUrl() { return url; }
    public Boolean getVisible() { return visible; }
    public Long getUsers() { return users; }
}
