package com.platform.backend.dto;

public class ExecutionResult {
    private String status;
    private String output;
    private String error;
    private Double timeSeconds;
    private Double memoryMb;

    public ExecutionResult() {
    }

    public ExecutionResult(String status, String output, String error, Double timeSeconds, Double memoryMb) {
        this.status = status;
        this.output = output;
        this.error = error;
        this.timeSeconds = timeSeconds;
        this.memoryMb = memoryMb;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getOutput() {
        return output;
    }

    public void setOutput(String output) {
        this.output = output;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }

    public Double getTimeSeconds() {
        return timeSeconds;
    }

    public void setTimeSeconds(Double timeSeconds) {
        this.timeSeconds = timeSeconds;
    }

    public Double getMemoryMb() {
        return memoryMb;
    }

    public void setMemoryMb(Double memoryMb) {
        this.memoryMb = memoryMb;
    }
}
