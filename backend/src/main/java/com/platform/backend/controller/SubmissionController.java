package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.SubmissionRequest;
import com.platform.backend.entity.Submission;
import com.platform.backend.repository.SubmissionRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/submissions")
@CrossOrigin(origins = "http://localhost:5173")
public class SubmissionController {
    private final SubmissionRepository submissionRepository;

    public SubmissionController(SubmissionRepository submissionRepository) {
        this.submissionRepository = submissionRepository;
    }

    // Save a new submission
    @PostMapping
    public ApiResponse<Submission> createSubmission(@RequestBody SubmissionRequest request) {
        Submission submission = new Submission();
        submission.setUserEmail(request.getUserEmail());
        submission.setUserName(request.getUserName());
        submission.setProblemId(request.getProblemId());
        submission.setProblemTitle(request.getProblemTitle());
        submission.setTopic(request.getTopic());
        submission.setDifficulty(request.getDifficulty());
        submission.setPoints(request.getPoints());
        submission.setLanguage(request.getLanguage());
        submission.setVerdict(request.getVerdict());
        submission.setCreatedAt(LocalDateTime.now());

        Submission saved = submissionRepository.save(submission);
        return ApiResponse.success("Submission saved", saved);
    }

    // Get every submission (used to build the leaderboard)
    @GetMapping
    public ApiResponse<List<Submission>> getAllSubmissions() {
        List<Submission> submissions = submissionRepository.findAll();
        return ApiResponse.success("Submissions fetched", submissions);
    }

    // Get submissions for one user (used by My Submissions page)
    @GetMapping("/user/{email}")
    public ApiResponse<List<Submission>> getSubmissionsByUser(@PathVariable String email) {
        List<Submission> submissions = submissionRepository.findByUserEmailOrderByCreatedAtDesc(email);
        return ApiResponse.success("Submissions fetched", submissions);
    }
}
