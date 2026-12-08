package com.platform.backend.repository;

import com.platform.backend.entity.RoomQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RoomQuestionRepository extends JpaRepository<RoomQuestion, Long> {
    List<RoomQuestion> findByRoomIdOrderByOrderNoAsc(Long roomId);

    void deleteByRoomId(Long roomId);
}
