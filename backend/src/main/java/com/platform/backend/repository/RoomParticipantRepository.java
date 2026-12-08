package com.platform.backend.repository;

import com.platform.backend.entity.RoomParticipant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoomParticipantRepository extends JpaRepository<RoomParticipant, Long> {
    Optional<RoomParticipant> findByRoomIdAndUserEmail(Long roomId, String userEmail);

    List<RoomParticipant> findByRoomIdOrderByJoinedAtAsc(Long roomId);

    List<RoomParticipant> findByRoomIdOrderByScoreDescTimeTakenSecondsAsc(Long roomId);

    List<RoomParticipant> findByUserEmailOrderByJoinedAtDesc(String userEmail);

    int countByRoomId(Long roomId);

    void deleteByRoomId(Long roomId);
}
