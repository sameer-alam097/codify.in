package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.PageSettingRequest;
import com.platform.backend.dto.PageSettingResponse;
import com.platform.backend.entity.PageSetting;
import com.platform.backend.repository.PageSettingRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class PageControlController {
    // Pages the admin may switch off. dashboard, profile, support and settings
    // are always on so nobody gets locked out (same list as the frontend).
    private static final Set<String> SWITCHABLE_PAGES =
            Set.of("problems", "submissions", "leaderboard", "certificates", "contests", "rooms");

    private static final String DEFAULT_MESSAGE =
            "We are making this page better for you. It will be back very soon. Thanks for your patience!";

    private final PageSettingRepository pageSettingRepository;

    public PageControlController(PageSettingRepository pageSettingRepository) {
        this.pageSettingRepository = pageSettingRepository;
    }

    private PageSettingResponse toResponse(PageSetting setting) {
        return new PageSettingResponse(setting.getKey(), setting.isEnabled(), setting.getMessage(),
                setting.getEta(), setting.getUpdatedAt());
    }

    private List<PageSettingResponse> allSettings() {
        return pageSettingRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    // Users + sidebar: stored settings. A page that is not listed is ON.
    @GetMapping("/pages")
    public ApiResponse<List<PageSettingResponse>> getPages() {
        return ApiResponse.success("Page settings fetched", allSettings());
    }

    // Admin: turn one page on/off, or edit its maintenance message
    @PutMapping("/admin/pages/{key}")
    public ApiResponse<PageSettingResponse> updatePage(@PathVariable String key, @RequestBody PageSettingRequest request) {
        if (!SWITCHABLE_PAGES.contains(key)) {
            return ApiResponse.error("This page cannot be switched off");
        }
        if (request.getEnabled() == null) {
            return ApiResponse.error("Missing enabled value");
        }

        PageSetting setting = pageSettingRepository.findById(key).orElseGet(() -> {
            PageSetting created = new PageSetting();
            created.setKey(key);
            return created;
        });

        setting.setEnabled(request.getEnabled());
        if (!request.getEnabled()) {
            String message = request.getMessage() == null ? "" : request.getMessage().trim();
            setting.setMessage(message.isEmpty() ? DEFAULT_MESSAGE : message);
            setting.setEta(request.getEta());
        }
        setting.setUpdatedAt(LocalDateTime.now());

        return ApiResponse.success("Page updated", toResponse(pageSettingRepository.save(setting)));
    }

    // Admin: switch every page back on
    @PostMapping("/admin/pages/enable-all")
    public ApiResponse<List<PageSettingResponse>> enableAll() {
        List<PageSetting> all = pageSettingRepository.findAll();
        LocalDateTime now = LocalDateTime.now();
        all.forEach(setting -> {
            setting.setEnabled(true);
            setting.setUpdatedAt(now);
        });
        pageSettingRepository.saveAll(all);
        return ApiResponse.success("All pages are live", allSettings());
    }
}
