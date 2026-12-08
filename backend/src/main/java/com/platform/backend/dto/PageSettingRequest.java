package com.platform.backend.dto;

public class PageSettingRequest {
    private Boolean enabled;
    private String message;
    private String eta;

    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getEta() { return eta; }
    public void setEta(String eta) { this.eta = eta; }
}
