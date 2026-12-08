package com.platform.backend.dto;

import java.util.List;

public class AiChatRequest {

    // Each message: { "role": "user" | "assistant", "content": "..." }
    // Sent as the running conversation so far, so the AI has context of
    // earlier turns in this chat session.
    private List<ChatMessage> messages;

    // Logged-in user's email (from localStorage on the frontend), so the
    // backend can look up THIS user's own progress/stats before answering.
    private String email;

    public AiChatRequest() {
    }

    public List<ChatMessage> getMessages() {
        return messages;
    }

    public void setMessages(List<ChatMessage> messages) {
        this.messages = messages;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public static class ChatMessage {
        private String role;
        private String content;

        public ChatMessage() {
        }

        public ChatMessage(String role, String content) {
            this.role = role;
            this.content = content;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }
    }
}
