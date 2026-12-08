package com.platform.backend.repository;

import com.platform.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    long countByAvatarId(Long avatarId);

    @Modifying
    @Query("update User u set u.avatarId = null where u.avatarId = :avatarId")
    int clearAvatar(@Param("avatarId") Long avatarId);
}
