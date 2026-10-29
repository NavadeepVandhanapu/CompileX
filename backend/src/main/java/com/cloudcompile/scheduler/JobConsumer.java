package com.cloudcompile.scheduler;

import com.cloudcompile.config.RabbitMqConfig;
import com.cloudcompile.entity.ExecutionResultEntity;
import com.cloudcompile.entity.SubmissionEntity;
import com.cloudcompile.model.SubmissionStatus;
import com.cloudcompile.repository.ExecutionResultRepository;
import com.cloudcompile.repository.SubmissionRepository;
import com.cloudcompile.sandbox.ExecutionCommand;
import com.cloudcompile.sandbox.ExecutionOutput;
import com.cloudcompile.sandbox.SandboxEngine;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

import com.cloudcompile.websocket.ExecutionStreamEvent;
import com.cloudcompile.websocket.ExecutionStreamService;

@Component
public class JobConsumer {

    private static final Logger log = LoggerFactory.getLogger(JobConsumer.class);

    private final SubmissionRepository submissionRepository;
    private final ExecutionResultRepository executionResultRepository;
    private final SandboxEngine sandboxEngine;
    private final ObjectMapper objectMapper;
    private final ExecutionStreamService executionStreamService;

    public JobConsumer(SubmissionRepository submissionRepository,
                       ExecutionResultRepository executionResultRepository,
                       SandboxEngine sandboxEngine,
                       ObjectMapper objectMapper,
                       ExecutionStreamService executionStreamService) {
        this.submissionRepository = submissionRepository;
        this.executionResultRepository = executionResultRepository;
        this.sandboxEngine = sandboxEngine;
        this.objectMapper = objectMapper;
        this.executionStreamService = executionStreamService;
    }

    /**
     * Consumes jobs from RabbitMQ with strict idempotency protection against duplicate delivery
     * and delegates to the isolated Docker sandbox engine.
     */
    @RabbitListener(queues = {RabbitMqConfig.COMPILATION_QUEUE, RabbitMqConfig.TRACING_QUEUE})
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
        executionStreamService.broadcastEvent(submission.getId(), ExecutionStreamEvent.statusChange(submission.getId(), SubmissionStatus.RUNNING));

        // Construct sandbox execution command
        ExecutionCommand command = new ExecutionCommand(
                payload.submissionId(),
                payload.language(),
                payload.sourceCode(),
                payload.stdin(),
                payload.traceRequested(),
                payload.timeoutSeconds(),
                payload.memoryMb(),
                payload.maxOutputBytes(),
                1000 // default max trace steps
        );

        // Execute inside disposable container sandbox
        ExecutionOutput output = sandboxEngine.execute(command);

        String traceJson = null;
        if (output.trace() != null) {
            try {
                traceJson = objectMapper.writeValueAsString(output.trace());
            } catch (Exception e) {
                log.warn("Failed to serialize trace for submission '{}': {}", submission.getId(), e.getMessage());
            }
        }

        // Persist execution result record
        ExecutionResultEntity result = new ExecutionResultEntity(
                submission,
                output.status(),
                output.stdout(),
                output.stderr(),
                output.compilerOutput(),
                output.exitCode(),
                output.executionTimeMs(),
                output.memoryUsedBytes(),
                !output.isSandboxed(),
                output.message(),
                traceJson
        );

        executionResultRepository.save(result);
        submission.setExecutionResult(result);

        // Transition 2: RUNNING -> Resulting status (ACCEPTED, COMPILATION_ERROR, TIMEOUT, etc.)
        submission.setStatus(output.status());
        submissionRepository.save(submission);
        log.info("Submission '{}' finished with status '{}' (Exit code: {}, Duration: {}ms)",
                submission.getId(), output.status(), output.exitCode(), output.executionTimeMs());

        // Broadcast final execution result over WebSocket
        executionStreamService.broadcastEvent(
                submission.getId(),
                ExecutionStreamEvent.completed(
                        submission.getId(),
                        output.status(),
                        output.stdout() != null && !output.stdout().isEmpty() ? output.stdout() : output.stderr(),
                        output.executionTimeMs(),
                        output.exitCode()
                )
        );
    }
}
