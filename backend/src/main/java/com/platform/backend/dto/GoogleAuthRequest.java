package com.platform.backend.dto;

public class GoogleAuthRequest {
    // The ID token (JWT credential) returned by Google Identity Services on the frontend
    private String credential;

    public String getCredential() {
        return credential;
    }

    public void setCredential(String credential) {
        this.credential = credential;
    }
}
