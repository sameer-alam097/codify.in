package com.platform.backend.repository;

import com.platform.backend.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    List<Certificate> findByUserEmailOrderByIssuedAtDesc(String userEmail);

    boolean existsByUserEmailAndMilestoneKey(String userEmail, String milestoneKey);
}
