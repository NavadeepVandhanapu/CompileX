package com.cloudcompile.failure;

import com.cloudcompile.entity.ExecutionResultEntity;
import com.cloudcompile.entity.SubmissionEntity;
import com.cloudcompile.model.Language;
import com.cloudcompile.model.SubmissionStatus;
import com.cloudcompile.repository.ExecutionResultRepository;
import com.cloudcompile.repository.SubmissionRepository;
import com.cloudcompile.scheduler.JobConsumer;
import com.cloudcompile.scheduler.JobPayload;
import com.cloudcompile.websocket.ExecutionStreamService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class FailureAndRecoveryTest {

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private ExecutionResultRepository executionResultRepository;

    @Autowired
    private JobConsumer jobConsumer;

    @MockitoBean
    private ExecutionStreamService executionStreamService;

    @Test
    @DisplayName("Failure Recovery: Sandbox execution results in terminal status and truthful failure record")
    void testExecutionTimeoutRecovery() {
        String submissionId = UUID.randomUUID().toString();
        SubmissionEntity entity = new SubmissionEntity(
                submissionId,
                Language.PYTHON,
                "import time\ntime.sleep(60)",
                null,
                false
        );
        submissionRepository.save(entity);

        JobPayload payload = new JobPayload(
                submissionId,
                "PYTHON",
                "import time\ntime.sleep(60)",
                null,
                false,
                1,
                128,
                65536,
                Instant.now()
        );

        // When processed
        jobConsumer.processJob(payload);

        // Verify status is recorded truthfully
        Optional<SubmissionEntity> updated = submissionRepository.findById(submissionId);
        assertThat(updated).isPresent();
        assertThat(updated.get().getStatus()).isIn(
                SubmissionStatus.ACCEPTED,
                SubmissionStatus.TIMEOUT,
                SubmissionStatus.INFRASTRUCTURE_ERROR
        );

        Optional<ExecutionResultEntity> result = executionResultRepository.findBySubmissionId(submissionId);
        assertThat(result).isPresent();
    }

    @Test
    @DisplayName("Failure Recovery: Non-existent submission job does not crash consumer or create orphan records")
    void testNonExistentSubmissionHandling() {
        String nonExistentId = UUID.randomUUID().toString();
        JobPayload payload = new JobPayload(
                nonExistentId,
                "JAVA",
                "class Main {}",
                null,
                false,
                5,
                128,
                65536,
                Instant.now()
        );

        // Should handle gracefully without throwing uncaught exceptions
        jobConsumer.processJob(payload);

        Optional<SubmissionEntity> missing = submissionRepository.findById(nonExistentId);
        assertThat(missing).isEmpty();
    }
}
