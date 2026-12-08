package com.platform.backend.repository;

import com.platform.backend.entity.Avatar;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AvatarRepository extends JpaRepository<Avatar, Long> {
    List<Avatar> findAllByVisibleTrueOrderByIdAsc();

    List<Avatar> findAllByOrderByIdDesc();
}
