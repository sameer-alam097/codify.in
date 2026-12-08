package com.platform.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

// One row per user page the admin has ever switched. A page with no row is ON.
@Entity
@Table(name = "page_settings")
public class PageSetting {
    @Id
    @Column(name = "page_key", length = 50)
    private String pageKey;

    @Column(nullable = false)
    private boolean enabled = true;

    @Column(columnDefinition = "TEXT")
    private String message;

    private String eta;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public PageSetting() {
    }

    public String getKey() { return pageKey; }
    public void setKey(String key) { this.pageKey = key; }

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getEta() { return eta; }
    public void setEta(String eta) { this.eta = eta; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
