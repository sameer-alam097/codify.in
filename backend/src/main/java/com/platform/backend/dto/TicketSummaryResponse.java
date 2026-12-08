package com.platform.backend.dto;

import java.time.LocalDateTime;

public class TicketSummaryResponse {
    private Long id;
    private String ticketNumber;
    private String title;
    private String category;
    private String priority;
    private String status;
    private String userEmail;
    private String userName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String lastActivityBy;
    private LocalDateTime lastActivityAt;

    public TicketSummaryResponse(Long id, String ticketNumber, String title, String category, String priority,
                                  String status, String userEmail, String userName, LocalDateTime createdAt,
                                  LocalDateTime updatedAt, String lastActivityBy, LocalDateTime lastActivityAt) {
        this.id = id;
        this.ticketNumber = ticketNumber;
        this.title = title;
        this.category = category;
        this.priority = priority;
        this.status = status;
        this.userEmail = userEmail;
        this.userName = userName;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.lastActivityBy = lastActivityBy;
        this.lastActivityAt = lastActivityAt;
    }

    public Long getId() {
        return id;
    }

    public String getTicketNumber() {
        return ticketNumber;
    }

    public String getTitle() {
        return title;
    }

    public String getCategory() {
        return category;
    }

    public String getPriority() {
        return priority;
    }

    public String getStatus() {
        return status;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public String getUserName() {
        return userName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public String getLastActivityBy() {
        return lastActivityBy;
    }

    public LocalDateTime getLastActivityAt() {
        return lastActivityAt;
    }
}
