package com.platform.backend.dto;

import java.util.List;

public class BatchTranslateRequest {

    private List<String> texts;
    private String targetLanguage; // e.g. "hi", "bn", "ta"

    public BatchTranslateRequest() {
    }

    public List<String> getTexts() {
        return texts;
    }

    public void setTexts(List<String> texts) {
        this.texts = texts;
    }

    public String getTargetLanguage() {
        return targetLanguage;
    }

    public void setTargetLanguage(String targetLanguage) {
        this.targetLanguage = targetLanguage;
    }
}
