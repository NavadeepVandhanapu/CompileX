package com.cloudcompile.repository;

import com.cloudcompile.entity.LanguageEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LanguageRepository extends JpaRepository<LanguageEntity, String> {
    List<LanguageEntity> findByEnabledTrue();
}
