package com.platform.backend.repository;

import com.platform.backend.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {
    Optional<Room> findByRoomId(String roomId);

    List<Room> findByTypeOrderByCreatedAtDesc(String type);

    List<Room> findByCreatorEmailOrderByCreatedAtDesc(String creatorEmail);

    boolean existsByRoomId(String roomId);
}
