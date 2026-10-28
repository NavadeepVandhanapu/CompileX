package com.cloudcompile.repository;

import com.cloudcompile.entity.SubmissionEntity;
import com.cloudcompile.model.SubmissionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SubmissionRepository extends JpaRepository<SubmissionEntity, String> {
    List<SubmissionEntity> findByStatus(SubmissionStatus status);
    List<SubmissionEntity> findAllByOrderByCreatedAtDesc();
    Page<SubmissionEntity> findByUserIdOrderByCreatedAtDesc(String userId, Pageable pageable);
}
