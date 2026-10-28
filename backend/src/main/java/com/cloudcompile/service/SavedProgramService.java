package com.cloudcompile.service;

import com.cloudcompile.dto.CreateSavedProgramRequest;
import com.cloudcompile.dto.SavedProgramDto;
import com.cloudcompile.dto.SubmissionResponse;
import com.cloudcompile.dto.UpdateSavedProgramRequest;
import com.cloudcompile.entity.SavedProgramEntity;
import com.cloudcompile.entity.SubmissionEntity;
import com.cloudcompile.entity.UserEntity;
import com.cloudcompile.exception.ResourceNotFoundException;
import com.cloudcompile.repository.SavedProgramRepository;
import com.cloudcompile.repository.SubmissionRepository;
import com.cloudcompile.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class SavedProgramService {

    private final SavedProgramRepository savedProgramRepository;
    private final SubmissionRepository submissionRepository;
    private final UserRepository userRepository;

    public SavedProgramService(SavedProgramRepository savedProgramRepository,
                               SubmissionRepository submissionRepository,
                               UserRepository userRepository) {
        this.savedProgramRepository = savedProgramRepository;
        this.submissionRepository = submissionRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<SavedProgramDto> getSavedProgramsForUser(String userId, int page, int size) {
        Page<SavedProgramEntity> programs = savedProgramRepository.findByUserIdOrderByUpdatedAtDesc(
                userId,
                PageRequest.of(Math.max(0, page), Math.min(size, 50))
        );
        return programs.map(SavedProgramDto::from).getContent();
    }

    @Transactional(readOnly = true)
    public SavedProgramDto getSavedProgram(String programId, String userId) {
        SavedProgramEntity program = savedProgramRepository.findById(programId)
                .orElseThrow(() -> new ResourceNotFoundException("Saved program not found with id: " + programId));

        if (!program.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You do not have permission to access this saved program");
        }

        return SavedProgramDto.from(program);
    }

    @Transactional
    public SavedProgramDto createSavedProgram(String userId, CreateSavedProgramRequest request) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        SavedProgramEntity entity = new SavedProgramEntity(
                user,
                request.title(),
                request.languageId().toLowerCase(),
                request.sourceCode(),
                request.stdin()
        );

        SavedProgramEntity saved = savedProgramRepository.save(entity);
        return SavedProgramDto.from(saved);
    }

    @Transactional
    public SavedProgramDto updateSavedProgram(String programId, String userId, UpdateSavedProgramRequest request) {
        SavedProgramEntity program = savedProgramRepository.findById(programId)
                .orElseThrow(() -> new ResourceNotFoundException("Saved program not found with id: " + programId));

        if (!program.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You do not have permission to update this saved program");
        }

        program.setTitle(request.title());
        program.setSourceCode(request.sourceCode());
        program.setStdin(request.stdin());
        program.setUpdatedAt(Instant.now());

        SavedProgramEntity updated = savedProgramRepository.save(program);
        return SavedProgramDto.from(updated);
    }

    @Transactional
    public void deleteSavedProgram(String programId, String userId) {
        SavedProgramEntity program = savedProgramRepository.findById(programId)
                .orElseThrow(() -> new ResourceNotFoundException("Saved program not found with id: " + programId));

        if (!program.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You do not have permission to delete this saved program");
        }

        savedProgramRepository.delete(program);
    }

    @Transactional(readOnly = true)
    public List<SubmissionResponse> getUserExecutionHistory(String userId, int page, int size) {
        Page<SubmissionEntity> submissions = submissionRepository.findByUserIdOrderByCreatedAtDesc(
                userId,
                PageRequest.of(Math.max(0, page), Math.min(size, 50))
        );
        return submissions.map(SubmissionResponse::from).getContent();
    }
}
