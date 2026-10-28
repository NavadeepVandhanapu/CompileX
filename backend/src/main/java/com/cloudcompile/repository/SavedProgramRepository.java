package com.cloudcompile.repository;

import com.cloudcompile.entity.SavedProgramEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SavedProgramRepository extends JpaRepository<SavedProgramEntity, String> {
    List<SavedProgramEntity> findByUserIdOrderByUpdatedAtDesc(String userId);
    Page<SavedProgramEntity> findByUserIdOrderByUpdatedAtDesc(String userId, Pageable pageable);
    Optional<SavedProgramEntity> findByIdAndUserId(String id, String userId);
}
