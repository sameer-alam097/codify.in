package com.platform.backend.dto;

import java.time.LocalDateTime;
import java.util.List;

public class TicketResponse {
    private Long id;
    private String ticketNumber;
    private String title;
    private String category;
    private String description;
    private String priority;
    private String status;
    private String userEmail;
    private String userName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime closedAt;
    private List<TicketReplyResponse> replies;

    public TicketResponse(Long id, String ticketNumber, String title, String category, String description,
                           String priority, String status, String userEmail, String userName,
                           LocalDateTime createdAt, LocalDateTime updatedAt, LocalDateTime closedAt,
                           List<TicketReplyResponse> replies) {
        this.id = id;
        this.ticketNumber = ticketNumber;
        this.title = title;
        this.category = category;
        this.description = description;
        this.priority = priority;
        this.status = status;
        this.userEmail = userEmail;
        this.userName = userName;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.closedAt = closedAt;
        this.replies = replies;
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

    public String getDescription() {
        return description;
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

    public LocalDateTime getClosedAt() {
        return closedAt;
    }

    public List<TicketReplyResponse> getReplies() {
        return replies;
    }
}
