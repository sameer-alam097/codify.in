package com.platform.backend.repository;

import com.platform.backend.entity.RoomInvite;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoomInviteRepository extends JpaRepository<RoomInvite, Long> {
    List<RoomInvite> findByRoomId(Long roomId);

    Optional<RoomInvite> findByRoomIdAndEmail(Long roomId, String email);

    int countByRoomId(Long roomId);
}
