package com.platform.backend.repository;

import com.platform.backend.entity.RoomSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoomSubmissionRepository extends JpaRepository<RoomSubmission, Long> {
    List<RoomSubmission> findByRoomIdAndUserEmail(Long roomId, String userEmail);

    Optional<RoomSubmission> findByRoomIdAndUserEmailAndQuestionId(Long roomId, String userEmail, Long questionId);

    void deleteByRoomId(Long roomId);
}
