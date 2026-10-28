package com.cloudcompile.repository;

import com.cloudcompile.entity.ExecutionResultEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ExecutionResultRepository extends JpaRepository<ExecutionResultEntity, String> {
    Optional<ExecutionResultEntity> findBySubmissionId(String submissionId);
}
