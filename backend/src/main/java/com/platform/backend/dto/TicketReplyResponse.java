package com.platform.backend.dto;

import java.time.LocalDateTime;

public class TicketReplyResponse {
    private Long id;
    private String senderEmail;
    private String senderName;
    private String senderRole;
    private String message;
    private LocalDateTime createdAt;

    public TicketReplyResponse(Long id, String senderEmail, String senderName, String senderRole,
                                String message, LocalDateTime createdAt) {
        this.id = id;
        this.senderEmail = senderEmail;
        this.senderName = senderName;
        this.senderRole = senderRole;
        this.message = message;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getSenderEmail() {
        return senderEmail;
    }

    public String getSenderName() {
        return senderName;
    }

    public String getSenderRole() {
        return senderRole;
    }

    public String getMessage() {
        return message;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
