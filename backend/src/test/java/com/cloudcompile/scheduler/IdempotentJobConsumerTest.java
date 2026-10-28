package com.cloudcompile.scheduler;

import com.cloudcompile.entity.ExecutionResultEntity;
import com.cloudcompile.entity.SubmissionEntity;
import com.cloudcompile.model.Language;
import com.cloudcompile.model.SubmissionStatus;
import com.cloudcompile.repository.ExecutionResultRepository;
import com.cloudcompile.repository.SubmissionRepository;
import com.cloudcompile.sandbox.DockerProcessExecutor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;

@SpringBootTest
class IdempotentJobConsumerTest {

    @Autowired
    private JobConsumer jobConsumer;

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private ExecutionResultRepository executionResultRepository;

    @MockitoBean
    private DockerProcessExecutor processExecutor;

    @BeforeEach
    void cleanUp() {
        executionResultRepository.deleteAll();
        submissionRepository.deleteAll();

        // Default mock behavior: Docker daemon is active and commands return success
        when(processExecutor.isDaemonRunning()).thenReturn(true);
        when(processExecutor.runCommand(any(), any(), any(), anyInt()))
                .thenReturn(new DockerProcessExecutor.ProcessResult(0, "Hello CloudCompile\n", "", 55L, false));
    }

    @Test
    @DisplayName("Successfully processes queued job and persists execution result record")
    void testProcessQueuedJob() {
        String submissionId = UUID.randomUUID().toString();
        SubmissionEntity submission = new SubmissionEntity(
                submissionId,
                Language.PYTHON,
                "print('Hello CloudCompile')",
                "",
                false
        );
        submissionRepository.save(submission);

        JobPayload payload = new JobPayload(
                submissionId,
                "python",
                "print('Hello CloudCompile')",
                "",
                false,
                5,
                256,
                524288,
                Instant.now()
        );

        jobConsumer.processJob(payload);

        SubmissionEntity updated = submissionRepository.findById(submissionId).orElseThrow();
        assertThat(updated.getStatus()).isEqualTo(SubmissionStatus.ACCEPTED);

        List<ExecutionResultEntity> results = executionResultRepository.findAll();
        assertThat(results).hasSize(1);
        assertThat(results.get(0).getSubmission().getId()).isEqualTo(submissionId);
        assertThat(results.get(0).getStatus()).isEqualTo(SubmissionStatus.ACCEPTED);
        assertThat(results.get(0).getStdout()).contains("Hello CloudCompile");
        assertThat(results.get(0).getExecutionTimeMs()).isEqualTo(55L);
    }

    @Test
    @DisplayName("Redelivered message is ignored idempotently without duplicating execution results")
    void testMessageRedeliveryIsIdempotent() {
        String submissionId = UUID.randomUUID().toString();
        SubmissionEntity submission = new SubmissionEntity(
                submissionId,
                Language.JAVA,
                "public class Main {}",
                "",
                false
        );
        submissionRepository.save(submission);

        JobPayload payload = new JobPayload(
                submissionId,
                "java",
                "public class Main {}",
                "",
                false,
                5,
                256,
                524288,
                Instant.now()
        );

        // First delivery: processes normally
        jobConsumer.processJob(payload);

        SubmissionEntity afterFirst = submissionRepository.findById(submissionId).orElseThrow();
        assertThat(afterFirst.getStatus()).isEqualTo(SubmissionStatus.ACCEPTED);
        assertThat(executionResultRepository.findAll()).hasSize(1);

        // Second delivery (simulating RabbitMQ redelivered message / retry)
        jobConsumer.processJob(payload);

        // Third delivery (simulating duplicate delivery)
        jobConsumer.processJob(payload);

        // Verification: Submission status remains ACCEPTED, results count remains strictly 1
        SubmissionEntity afterRedeliveries = submissionRepository.findById(submissionId).orElseThrow();
        assertThat(afterRedeliveries.getStatus()).isEqualTo(SubmissionStatus.ACCEPTED);
        assertThat(executionResultRepository.findAll()).hasSize(1);
    }

    @Test
    @DisplayName("Orphaned or non-existent submission job is safely discarded without error")
    void testNonExistentSubmissionJobDiscarded() {
        String nonExistentId = UUID.randomUUID().toString();
        JobPayload payload = new JobPayload(
                nonExistentId,
                "c",
                "int main() { return 0; }",
                "",
                false,
                5,
                256,
                524288,
                Instant.now()
        );

        // Must not throw an exception
        jobConsumer.processJob(payload);

        assertThat(submissionRepository.findById(nonExistentId)).isEmpty();
        assertThat(executionResultRepository.findAll()).isEmpty();
    }
}
