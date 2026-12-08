package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.ClaimCertificateRequest;
import com.platform.backend.entity.Certificate;
import com.platform.backend.entity.Submission;
import com.platform.backend.repository.CertificateRepository;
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
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/certificates")
@CrossOrigin(origins = "http://localhost:5173")
public class CertificateController {

    private final CertificateRepository certificateRepository;
    private final SubmissionRepository submissionRepository;

    public CertificateController(CertificateRepository certificateRepository, SubmissionRepository submissionRepository) {
        this.certificateRepository = certificateRepository;
        this.submissionRepository = submissionRepository;
    }

    @GetMapping("/user/{email}")
    public ApiResponse<List<Certificate>> getMyCertificates(@PathVariable String email) {
        List<Certificate> certificates = certificateRepository.findByUserEmailOrderByIssuedAtDesc(email);
        return ApiResponse.success("Certificates fetched", certificates);
    }

    @PostMapping("/claim")
    public ApiResponse<Certificate> claimCertificate(@RequestBody ClaimCertificateRequest request) {
        if (certificateRepository.existsByUserEmailAndMilestoneKey(request.getEmail(), request.getMilestoneKey())) {
            return ApiResponse.error("This credential has already been claimed");
        }

        // Verify eligibility server-side from actual accepted submissions —
        // never trust a solved-count sent by the client.
        List<Submission> accepted = submissionRepository.findByUserEmailAndVerdict(request.getEmail(), "ACCEPTED");
        Set<Long> distinctSolvedProblemIds = accepted.stream()
                .map(Submission::getProblemId)
                .collect(Collectors.toSet());

        int requiredSolved = request.getRequiredSolved() == null ? 0 : request.getRequiredSolved();
        if (distinctSolvedProblemIds.size() < requiredSolved) {
            return ApiResponse.error("You haven't met the requirement for this credential yet");
        }

        Certificate certificate = new Certificate();
        certificate.setUserEmail(request.getEmail());
        certificate.setUserName(request.getName());
        certificate.setMilestoneKey(request.getMilestoneKey());
        certificate.setMilestoneTitle(request.getMilestoneTitle());
        certificate.setMilestoneDescription(request.getMilestoneDescription());
        certificate.setVerificationId("CDFY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        certificate.setIssuedAt(LocalDateTime.now());

        Certificate saved = certificateRepository.save(certificate);
        return ApiResponse.success("Credential claimed successfully", saved);
    }
}
