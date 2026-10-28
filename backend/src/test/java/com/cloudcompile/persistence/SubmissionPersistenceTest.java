package com.cloudcompile.persistence;

import com.cloudcompile.entity.ExecutionResultEntity;
import com.cloudcompile.entity.SubmissionEntity;
import com.cloudcompile.model.Language;
import com.cloudcompile.model.SubmissionStatus;
import com.cloudcompile.repository.ExecutionResultRepository;
import com.cloudcompile.repository.SubmissionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Transactional
class SubmissionPersistenceTest {

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private ExecutionResultRepository executionResultRepository;

    @BeforeEach
    void cleanUp() {
        executionResultRepository.deleteAll();
        submissionRepository.deleteAll();
    }

    @Test
    @DisplayName("Persists and retrieves a new submission entity with initial QUEUED status")
    void testSaveAndRetrieveSubmission() {
        String id = UUID.randomUUID().toString();
        SubmissionEntity entity = new SubmissionEntity(
                id,
                Language.JAVA,
                "public class Main { public static void main(String[] args) {} }",
                "sample stdin",
                false
        );

        SubmissionEntity saved = submissionRepository.save(entity);
        assertThat(saved.getId()).isEqualTo(id);
        assertThat(saved.getStatus()).isEqualTo(SubmissionStatus.QUEUED);
        assertThat(saved.getCreatedAt()).isNotNull();

        Optional<SubmissionEntity> retrieved = submissionRepository.findById(id);
        assertThat(retrieved).isPresent();
        assertThat(retrieved.get().getSourceCode()).contains("public class Main");
        assertThat(retrieved.get().getLanguageId()).isEqualTo("java");
    }

    @Test
    @DisplayName("Updates submission status and links execution result entity")
    void testStatusTransitionAndExecutionResultPersistence() {
        String id = UUID.randomUUID().toString();
        SubmissionEntity submission = new SubmissionEntity(
                id,
                Language.PYTHON,
                "print('Hello persistent world')",
                "",
                false
        );
        submissionRepository.save(submission);

        // Transition: QUEUED -> RUNNING
        submission.setStatus(SubmissionStatus.RUNNING);
        submissionRepository.save(submission);

        SubmissionEntity running = submissionRepository.findById(id).orElseThrow();
        assertThat(running.getStatus()).isEqualTo(SubmissionStatus.RUNNING);

        // Attach ExecutionResult
        ExecutionResultEntity result = new ExecutionResultEntity(
                running,
                SubmissionStatus.ACCEPTED,
                "Hello persistent world\n",
                "",
                null,
                0,
                88L,
                19922944L,
                true,
                "Execution persisted in database"
        );
        executionResultRepository.save(result);
        running.setExecutionResult(result);
        running.setStatus(SubmissionStatus.ACCEPTED);
        submissionRepository.save(running);

        // Verification
        Optional<ExecutionResultEntity> savedResult = executionResultRepository.findBySubmissionId(id);
        assertThat(savedResult).isPresent();
        assertThat(savedResult.get().getStatus()).isEqualTo(SubmissionStatus.ACCEPTED);
        assertThat(savedResult.get().getStdout()).contains("Hello persistent world");
        assertThat(savedResult.get().getExitCode()).isEqualTo(0);
        assertThat(savedResult.get().getExecutionTimeMs()).isEqualTo(88L);
    }
}
