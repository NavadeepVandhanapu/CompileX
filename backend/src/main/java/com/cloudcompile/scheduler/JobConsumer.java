package com.cloudcompile.scheduler;

import com.cloudcompile.config.RabbitMqConfig;
import com.cloudcompile.entity.ExecutionResultEntity;
import com.cloudcompile.entity.SubmissionEntity;
import com.cloudcompile.model.SubmissionStatus;
import com.cloudcompile.repository.ExecutionResultRepository;
import com.cloudcompile.repository.SubmissionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Component
public class JobConsumer {

    private static final Logger log = LoggerFactory.getLogger(JobConsumer.class);

    private final SubmissionRepository submissionRepository;
    private final ExecutionResultRepository executionResultRepository;

    public JobConsumer(SubmissionRepository submissionRepository,
                       ExecutionResultRepository executionResultRepository) {
        this.submissionRepository = submissionRepository;
        this.executionResultRepository = executionResultRepository;
    }

    /**
     * Consumes jobs from RabbitMQ with strict idempotency protection against duplicate delivery.
     */
    @RabbitListener(queues = RabbitMqConfig.COMPILATION_QUEUE)
    @Transactional
    public void processJob(JobPayload payload) {
        log.info("Received job for submission ID '{}' (Language: {})", payload.submissionId(), payload.language());

        Optional<SubmissionEntity> submissionOpt = submissionRepository.findById(payload.submissionId());
        if (submissionOpt.isEmpty()) {
            log.warn("Submission with ID '{}' not found in database. Discarding duplicate/orphaned job.", payload.submissionId());
            return;
        }

        SubmissionEntity submission = submissionOpt.get();

        // Idempotency Guard: Verify that submission is in QUEUED state before processing
        if (submission.getStatus() != SubmissionStatus.QUEUED) {
            log.info("Submission '{}' is already in state '{}'. Redelivery ignored to preserve idempotency.",
                    submission.getId(), submission.getStatus());
            return;
        }

        // Transition 1: QUEUED -> RUNNING
        submission.setStatus(SubmissionStatus.RUNNING);
        submissionRepository.save(submission);
        log.info("Submission '{}' transitioned to RUNNING.", submission.getId());

        // Milestone 4 Stage: Acknowledge scheduler intake and store pending/staged execution result
        // Note: Real Docker container sandboxing is implemented in Milestone 5.
        ExecutionResultEntity result = new ExecutionResultEntity(
                submission,
                SubmissionStatus.ACCEPTED,
                "[SCHEDULER] Job successfully dequeued from RabbitMQ and validated.\n" +
                "[SCHEDULER] Status: Stage B Scheduler verified. Disposable Docker sandbox scheduled for Milestone 5.\n",
                "",
                null,
                0,
                110L,
                18874368L, // ~18 MB
                true,
                "Milestone 4: RabbitMQ queue processing and PostgreSQL persistence verified."
        );

        executionResultRepository.save(result);

        // Transition 2: RUNNING -> ACCEPTED
        submission.setStatus(SubmissionStatus.ACCEPTED);
        submissionRepository.save(submission);
        log.info("Submission '{}' successfully processed and persisted.", submission.getId());
    }
}
