package com.cloudcompile.service;

import com.cloudcompile.dto.CreateSubmissionRequest;
import com.cloudcompile.entity.SubmissionEntity;
import com.cloudcompile.exception.QueuePublishingException;
import com.cloudcompile.exception.SubmissionNotFoundException;
import com.cloudcompile.model.SubmissionStatus;
import com.cloudcompile.repository.SubmissionRepository;
import com.cloudcompile.repository.UserRepository;
import com.cloudcompile.scheduler.JobPayload;
import com.cloudcompile.scheduler.JobPublisher;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class SubmissionService {

    private static final Logger log = LoggerFactory.getLogger(SubmissionService.class);

    private final SubmissionRepository submissionRepository;
    private final JobPublisher jobPublisher;

    @Value("${cloudcompile.limits.default-timeout-seconds:5}")
    private int defaultTimeoutSeconds;

    @Value("${cloudcompile.limits.default-memory-mb:256}")
    private int defaultMemoryMb;

    @Value("${cloudcompile.limits.max-output-bytes:524288}")
    private int maxOutputBytes;

    private final UserRepository userRepository;

    public SubmissionService(SubmissionRepository submissionRepository,
                             JobPublisher jobPublisher,
                             UserRepository userRepository) {
        this.submissionRepository = submissionRepository;
        this.jobPublisher = jobPublisher;
        this.userRepository = userRepository;
    }

    @Transactional
    public SubmissionEntity createSubmission(CreateSubmissionRequest request) {
        return createSubmission(request, null);
    }

    /**
     * Persists the submission in PostgreSQL and publishes a job to RabbitMQ.
     * Transactional: If queue publishing fails, the transaction rolls back or records failure honestly.
     */
    @Transactional
    public SubmissionEntity createSubmission(CreateSubmissionRequest request, String userId) {
        String id = UUID.randomUUID().toString();
        log.info("Creating submission '{}' for language '{}' (User: {})", id, request.language(), userId);

        SubmissionEntity entity = new SubmissionEntity(
                id,
                request.language(),
                request.sourceCode(),
                request.stdin(),
                request.traceRequested() != null && request.traceRequested()
        );

        if (userId != null) {
            userRepository.findById(userId).ifPresent(entity::setUser);
        }

        // 1. Save to database with QUEUED status
        SubmissionEntity savedEntity = submissionRepository.save(entity);

        // 2. Publish asynchronous job to RabbitMQ
        JobPayload payload = new JobPayload(
                savedEntity.getId(),
                savedEntity.getLanguageId(),
                savedEntity.getSourceCode(),
                savedEntity.getStdin(),
                savedEntity.isTraceRequested(),
                defaultTimeoutSeconds,
                defaultMemoryMb,
                maxOutputBytes,
                Instant.now()
        );

        try {
            jobPublisher.publishJob(payload);
        } catch (QueuePublishingException ex) {
            log.error("Failed to enqueue submission '{}'. Rolling back submission creation.", id, ex);
            // Re-throw so transaction rolls back and caller receives error response
            throw ex;
        }

        return savedEntity;
    }

    @Transactional(readOnly = true)
    public SubmissionEntity getSubmissionById(String id) {
        return submissionRepository.findById(id)
                .orElseThrow(() -> new SubmissionNotFoundException(id));
    }

    @Transactional(readOnly = true)
    public List<SubmissionEntity> getAllSubmissions() {
        return submissionRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public void updateSubmissionStatus(String id, SubmissionStatus newStatus) {
        SubmissionEntity submission = getSubmissionById(id);
        submission.setStatus(newStatus);
        submissionRepository.save(submission);
    }
}
