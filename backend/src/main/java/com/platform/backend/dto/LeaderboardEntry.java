package com.platform.backend.dto;

public class LeaderboardEntry {
    private int rank;
    private String name;
    private int score;
    private int solved;
    private double accuracy;
    private Integer timeTakenSeconds;
    private boolean submitted;

    public LeaderboardEntry() {
    }

    public LeaderboardEntry(int rank, String name, int score, int solved, double accuracy,
                             Integer timeTakenSeconds, boolean submitted) {
        this.rank = rank;
        this.name = name;
        this.score = score;
        this.solved = solved;
        this.accuracy = accuracy;
        this.timeTakenSeconds = timeTakenSeconds;
        this.submitted = submitted;
    }

    public int getRank() {
        return rank;
    }

    public void setRank(int rank) {
        this.rank = rank;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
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

    public double getAccuracy() {
        return accuracy;
    }

    public void setAccuracy(double accuracy) {
        this.accuracy = accuracy;
    }

    public Integer getTimeTakenSeconds() {
        return timeTakenSeconds;
    }

    public void setTimeTakenSeconds(Integer timeTakenSeconds) {
        this.timeTakenSeconds = timeTakenSeconds;
    }

    public boolean isSubmitted() {
        return submitted;
    }

    public void setSubmitted(boolean submitted) {
        this.submitted = submitted;
    }
}
