package com.platform.backend.dto;

public class ClaimCertificateRequest {
    private String email;
    private String name;
    private String milestoneKey;
    private String milestoneTitle;
    private String milestoneDescription;
    private Integer requiredSolved;

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getMilestoneKey() {
        return milestoneKey;
    }

    public void setMilestoneKey(String milestoneKey) {
        this.milestoneKey = milestoneKey;
    }

    public String getMilestoneTitle() {
        return milestoneTitle;
    }

    public void setMilestoneTitle(String milestoneTitle) {
        this.milestoneTitle = milestoneTitle;
    }

    public String getMilestoneDescription() {
        return milestoneDescription;
    }

    public void setMilestoneDescription(String milestoneDescription) {
        this.milestoneDescription = milestoneDescription;
    }

    public Integer getRequiredSolved() {
        return requiredSolved;
    }

    public void setRequiredSolved(Integer requiredSolved) {
        this.requiredSolved = requiredSolved;
    }
}
