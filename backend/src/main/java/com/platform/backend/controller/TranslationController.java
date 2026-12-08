package com.platform.backend.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.BatchTranslateRequest;
import com.platform.backend.dto.BatchTranslateResponse;
import com.platform.backend.dto.TranslateRequest;
import com.platform.backend.dto.TranslateResponse;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.ArrayList;
import java.util.List;

// Translates dynamic, database-backed content (problem descriptions, hints,
// editorials — text i18next's static JSON files can't cover) and, via the
// batch endpoint below, the ~500 static UI strings for languages that don't
// ship a hand-written locales/<code>.json file (see dynamicTranslate.js on
// the frontend).
//
// Uses Google Translate's free public endpoint (the same one the "Google
// Translate" website/widget calls under the hood) — no API key, no Google
// Cloud project, no billing card required.
//
// Trade-off vs. the official Cloud Translation API: this endpoint isn't a
// documented, supported Google product. It can rate-limit under heavy
// traffic or change behaviour without notice. Fine for a project like this;
// for large production volume, switch to the paid Cloud Translation API
// (needs a billing account) or a service like LibreTranslate/DeepL instead.
@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class TranslationController {

    private static final String GOOGLE_TRANSLATE_URL = "https://translate.googleapis.com/translate_a/single";

    // Separator used to pack many short UI strings into a single Google
    // Translate request instead of one HTTP round-trip per string (that was
    // the entire reason bn/ta/te/mr/gu/kn used to take ~10s: ~500 strings at
    // 10-at-a-time was ~50 sequential round trips). Google preserves line
    // breaks inside the translated text it returns, so joining with "\n"
    // and splitting the result back apart works reliably for short,
    // punctuation-light UI labels.
    private static final String BATCH_SEPARATOR = "\n";

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public TranslationController(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/api/translate")
    public ApiResponse<TranslateResponse> translate(@RequestBody TranslateRequest request) {
        if (request.getText() == null || request.getText().isBlank()) {
            return ApiResponse.error("No text provided.");
        }
        if (request.getTargetLanguage() == null || request.getTargetLanguage().isBlank()) {
            return ApiResponse.error("No target language provided.");
        }

        try {
            RawTranslation raw = callGoogleTranslate(request.getText(), request.getTargetLanguage());
            return ApiResponse.success("ok", new TranslateResponse(raw.text, raw.detectedSourceLanguage));
        } catch (RestClientException exception) {
            return ApiResponse.error("Translation failed: could not reach Google Translate — " + exception.getMessage());
        } catch (Exception exception) {
            return ApiResponse.error("Translation failed: " + exception.getMessage());
        }
    }

    // Translates many strings (e.g. a whole en.json UI bundle) in one shot.
    // The frontend still chunks its ~500 strings into batches of ~40 and
    // fires a handful of these in parallel — this endpoint is what turns
    // each chunk into a single Google Translate call instead of 40.
    @PostMapping("/api/translate/batch")
    public ApiResponse<BatchTranslateResponse> translateBatch(@RequestBody BatchTranslateRequest request) {
        if (request.getTexts() == null || request.getTexts().isEmpty()) {
            return ApiResponse.error("No texts provided.");
        }
        if (request.getTargetLanguage() == null || request.getTargetLanguage().isBlank()) {
            return ApiResponse.error("No target language provided.");
        }

        List<String> texts = request.getTexts();

        try {
            String joinedText = String.join(BATCH_SEPARATOR, texts);
            RawTranslation raw = callGoogleTranslate(joinedText, request.getTargetLanguage());
            List<String> translated = splitPreservingCount(raw.text, texts.size());

            if (translated == null) {
                // Line count drifted from the input (Google occasionally merges
                // or re-wraps short lines) — fall back to translating this
                // chunk's strings individually so correctness never suffers,
                // just this one chunk's speed.
                translated = translateIndividually(texts, request.getTargetLanguage());
            }

            return ApiResponse.success("ok", new BatchTranslateResponse(translated));
        } catch (RestClientException exception) {
            return ApiResponse.error("Translation failed: could not reach Google Translate — " + exception.getMessage());
        } catch (Exception exception) {
            return ApiResponse.error("Translation failed: " + exception.getMessage());
        }
    }

    private List<String> splitPreservingCount(String translatedJoinedText, int expectedCount) {
        String[] parts = translatedJoinedText.split(BATCH_SEPARATOR, -1);
        if (parts.length != expectedCount) {
            return null;
        }
        List<String> result = new ArrayList<>(parts.length);
        for (String part : parts) {
            result.add(part.trim());
        }
        return result;
    }

    private List<String> translateIndividually(List<String> texts, String targetLanguage) {
        List<String> result = new ArrayList<>(texts.size());
        for (String text : texts) {
            try {
                result.add(callGoogleTranslate(text, targetLanguage).text);
            } catch (Exception exception) {
                result.add(text); // better an English fallback than a broken UI
            }
        }
        return result;
    }

    private RawTranslation callGoogleTranslate(String text, String targetLanguage) {
        String url = UriComponentsBuilder.fromHttpUrl(GOOGLE_TRANSLATE_URL)
                .queryParam("client", "gtx")
                .queryParam("sl", "en")
                .queryParam("tl", targetLanguage)
                .queryParam("dt", "t")
                .queryParam("q", text)
                .build()
                .toUriString();

        HttpHeaders headers = new HttpHeaders();
        // Google blocks requests with no/odd User-Agent on this endpoint
        headers.set("User-Agent", "Mozilla/5.0 (compatible; CodifyTranslate/1.0)");
        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String rawResponse = restTemplate.exchange(url, org.springframework.http.HttpMethod.GET, entity, String.class).getBody();

        if (rawResponse == null || rawResponse.isBlank()) {
            throw new IllegalStateException("empty response from Google.");
        }

        JsonNode root;
        try {
            root = objectMapper.readTree(rawResponse);
        } catch (Exception exception) {
            throw new IllegalStateException("could not parse Google's response.");
        }
        JsonNode segments = root.get(0);

        if (segments == null || !segments.isArray() || segments.isEmpty()) {
            throw new IllegalStateException("no translation returned by Google.");
        }

        StringBuilder translatedText = new StringBuilder();
        for (JsonNode segment : segments) {
            JsonNode piece = segment.get(0);
            if (piece != null && !piece.isNull()) {
                translatedText.append(piece.asText());
            }
        }

        String detectedSourceLanguage = "en";
        JsonNode detectedNode = root.get(2);
        if (detectedNode != null && !detectedNode.isNull()) {
            detectedSourceLanguage = detectedNode.asText();
        }

        return new RawTranslation(translatedText.toString(), detectedSourceLanguage);
    }

    private static class RawTranslation {
        final String text;
        final String detectedSourceLanguage;

        RawTranslation(String text, String detectedSourceLanguage) {
            this.text = text;
            this.detectedSourceLanguage = detectedSourceLanguage;
        }
    }
}
