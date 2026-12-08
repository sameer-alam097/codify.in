package com.platform.backend.repository;

import com.platform.backend.entity.ContestParticipant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContestParticipantRepository extends JpaRepository<ContestParticipant, Long> {
    Optional<ContestParticipant> findByContestIdAndUserEmail(Long contestId, String userEmail);

    List<ContestParticipant> findByContestIdOrderByJoinedAtAsc(Long contestId);

    List<ContestParticipant> findByUserEmailOrderByJoinedAtDesc(String userEmail);

    int countByContestId(Long contestId);
}
