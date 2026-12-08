package com.platform.backend.repository;

import com.platform.backend.entity.PageSetting;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PageSettingRepository extends JpaRepository<PageSetting, String> {
}
