package com.platform.backend.dto;

import java.util.List;

public class BatchTranslateResponse {

    private List<String> translatedTexts;

    public BatchTranslateResponse() {
    }

    public BatchTranslateResponse(List<String> translatedTexts) {
        this.translatedTexts = translatedTexts;
    }

    public List<String> getTranslatedTexts() {
        return translatedTexts;
    }

    public void setTranslatedTexts(List<String> translatedTexts) {
        this.translatedTexts = translatedTexts;
    }
}
