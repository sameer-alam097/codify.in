package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.ExecutionRequest;
import com.platform.backend.dto.ExecutionResult;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class ExecutionController {

    private final RestTemplate restTemplate;

    @Value("${onlinecompiler.api.key}")
    private String apiKey;

    private static final String API_URL = "https://api.onlinecompiler.io/api/run-code-sync/";

    public ExecutionController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    // OnlineCompiler.io compiler identifiers — https://onlinecompiler.io/docs#compilers
    private String getCompilerId(String language) {
        if (language.equalsIgnoreCase("Java")) return "openjdk-25";
        if (language.equalsIgnoreCase("Python")) return "python-3.14";
        if (language.equalsIgnoreCase("C++")) return "g++-15";
        if (language.equalsIgnoreCase("C")) return "gcc-15";
        if (language.equalsIgnoreCase("C#")) return "dotnet-csharp-9";
        if (language.equalsIgnoreCase("Go")) return "go-1.26";
        if (language.equalsIgnoreCase("Rust")) return "rust-1.93";
        if (language.equalsIgnoreCase("PHP")) return "php-8.5";
        if (language.equalsIgnoreCase("Ruby")) return "ruby-4.0";
        if (language.equalsIgnoreCase("TypeScript")) return "typescript-deno";
        throw new RuntimeException("Unsupported language: " + language);
    }

    // OnlineCompiler.io always looks for a class named "Main" when running Java.
    // So no matter what class name the user types (e.g. "AddTwoNumbers"),
    // we silently rename it to "Main" right before sending it off — the user
    // never has to know or care about this restriction.
    private String fixJavaClassName(String code) {
        return code.replaceFirst("public\\s+class\\s+\\w+", "public class Main");
    }

    // The API sometimes returns time/memory as a Number, sometimes as a String — handle both safely
    private Double parseToDouble(Object value) {
        if (value == null) return null;
        if (value instanceof Number) return ((Number) value).doubleValue();
        try {
            return Double.parseDouble(value.toString().trim());
        } catch (NumberFormatException exception) {
            return null;
        }
    }

    @PostMapping("/api/execute")
    public ApiResponse<ExecutionResult> executeCode(@RequestBody ExecutionRequest request) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Content-Type", "application/json");
            headers.set("Authorization", apiKey);

            String codeToRun = request.getCode();
            if (request.getLanguage().equalsIgnoreCase("Java")) {
                codeToRun = fixJavaClassName(codeToRun);
            }

            Map<String, Object> body = new HashMap<>();
            body.put("compiler", getCompilerId(request.getLanguage()));
            body.put("code", codeToRun);
            body.put("input", request.getInput() == null ? "" : request.getInput());

            HttpEntity<Map<String, Object>> httpEntity = new HttpEntity<>(body, headers);

            ResponseEntity<Map> response = restTemplate.exchange(API_URL, HttpMethod.POST, httpEntity, Map.class);
            Map<String, Object> result = response.getBody();

            String output = (String) result.get("output");
            String error = (String) result.get("error");
            Object exitCodeObj = result.get("exit_code");
            int exitCode = exitCodeObj == null ? -1 : ((Number) exitCodeObj).intValue();

            Object timeObj = result.get("time");
            Double timeSeconds = parseToDouble(timeObj);

            // OnlineCompiler.io returns "memory" in KB (e.g. "8192" for a
            // Hello World), not MB — convert it here so what we store/display
            // is actually megabytes.
            Object memoryObj = result.get("memory");
            Double memoryKb = parseToDouble(memoryObj);
            Double memoryMb = memoryKb == null ? null : memoryKb / 1024.0;

            String status;
            if (exitCode == 0) {
                status = "Success";
            } else if (error != null && !error.isBlank()) {
                status = "Runtime Error";
            } else {
                status = "Error";
            }

            ExecutionResult executionResult = new ExecutionResult(status, output, error, timeSeconds, memoryMb);
            return ApiResponse.success("Execution complete", executionResult);

        } catch (Exception exception) {
            return ApiResponse.error("Execution failed: " + exception.getMessage());
        }
    }
}
