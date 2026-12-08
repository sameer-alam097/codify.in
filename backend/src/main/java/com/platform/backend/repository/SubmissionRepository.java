package com.platform.backend.repository;

import com.platform.backend.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    List<Submission> findByUserEmailOrderByCreatedAtDesc(String userEmail);

    List<Submission> findByUserEmailAndVerdict(String userEmail, String verdict);

    List<Submission> findByUserEmailAndVerdictAndProblemIdIn(String userEmail, String verdict, List<Long> problemIds);
}
