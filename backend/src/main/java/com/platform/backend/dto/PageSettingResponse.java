package com.platform.backend.dto;

import java.time.LocalDateTime;

public class PageSettingResponse {
    private String key;
    private boolean enabled;
    private String message;
    private String eta;
    private LocalDateTime updatedAt;

    public PageSettingResponse(String key, boolean enabled, String message, String eta, LocalDateTime updatedAt) {
        this.key = key;
        this.enabled = enabled;
        this.message = message;
        this.eta = eta;
        this.updatedAt = updatedAt;
    }

    public String getKey() { return key; }
    public boolean isEnabled() { return enabled; }
    public String getMessage() { return message; }
    public String getEta() { return eta; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
