package com.platform.backend.dto;

import java.util.List;

public class ContestStatus {
    private boolean joined;
    private int score;
    private int solved;
    private int totalProblems;
    private boolean eligibleForCertificate;
    private boolean certificateClaimed;
    private boolean expired;
    private List<Long> solvedProblemIds;
    private int violationCount;

    public boolean isJoined() {
        return joined;
    }

    public void setJoined(boolean joined) {
        this.joined = joined;
    }

    public int getScore() {
        return score;
    }

    public void setScore(int score) {
        this.score = score;
    }

    public int getSolved() {
        return solved;
    }

    public void setSolved(int solved) {
        this.solved = solved;
    }

    public int getTotalProblems() {
        return totalProblems;
    }

    public void setTotalProblems(int totalProblems) {
        this.totalProblems = totalProblems;
    }

    public boolean isEligibleForCertificate() {
        return eligibleForCertificate;
    }

    public void setEligibleForCertificate(boolean eligibleForCertificate) {
        this.eligibleForCertificate = eligibleForCertificate;
    }

    public boolean isCertificateClaimed() {
        return certificateClaimed;
    }

    public void setCertificateClaimed(boolean certificateClaimed) {
        this.certificateClaimed = certificateClaimed;
    }

    public boolean isExpired() {
        return expired;
    }

    public void setExpired(boolean expired) {
        this.expired = expired;
    }

    public List<Long> getSolvedProblemIds() {
        return solvedProblemIds;
    }

    public void setSolvedProblemIds(List<Long> solvedProblemIds) {
        this.solvedProblemIds = solvedProblemIds;
    }

    public int getViolationCount() {
        return violationCount;
    }

    public void setViolationCount(int violationCount) {
        this.violationCount = violationCount;
    }
}
