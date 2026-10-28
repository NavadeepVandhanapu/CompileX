package com.cloudcompile.entity;

import com.cloudcompile.model.SubmissionStatus;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "execution_results")
public class ExecutionResultEntity {

    @Id
    @Column(length = 64)
    private String id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submission_id", nullable = false, unique = true)
    private SubmissionEntity submission;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private SubmissionStatus status;

    @Column(columnDefinition = "TEXT")
    private String stdout;

    @Column(columnDefinition = "TEXT")
    private String stderr;

    @Column(name = "compiler_output", columnDefinition = "TEXT")
    private String compilerOutput;

    @Column(name = "exit_code")
    private Integer exitCode;

    @Column(name = "execution_time_ms")
    private Long executionTimeMs;

    @Column(name = "memory_used_bytes")
    private Long memoryUsedBytes;

    @Column(name = "completed_at", nullable = false)
    private Instant completedAt = Instant.now();

    @Column(name = "is_simulation", nullable = false)
    private boolean simulation = true;

    @Column(length = 512)
    private String message;

    @Column(name = "trace_data", columnDefinition = "TEXT")
    private String traceData;

    public ExecutionResultEntity() {
        this.id = UUID.randomUUID().toString();
    }

    public ExecutionResultEntity(SubmissionEntity submission, SubmissionStatus status,
                                 String stdout, String stderr, String compilerOutput,
                                 Integer exitCode, Long executionTimeMs, Long memoryUsedBytes,
                                 boolean simulation, String message) {
        this(submission, status, stdout, stderr, compilerOutput, exitCode, executionTimeMs, memoryUsedBytes, simulation, message, null);
    }

    public ExecutionResultEntity(SubmissionEntity submission, SubmissionStatus status,
                                 String stdout, String stderr, String compilerOutput,
                                 Integer exitCode, Long executionTimeMs, Long memoryUsedBytes,
                                 boolean simulation, String message, String traceData) {
        this.id = UUID.randomUUID().toString();
        this.submission = submission;
        this.status = status;
        this.stdout = stdout;
        this.stderr = stderr;
        this.compilerOutput = compilerOutput;
        this.exitCode = exitCode;
        this.executionTimeMs = executionTimeMs;
        this.memoryUsedBytes = memoryUsedBytes;
        this.completedAt = Instant.now();
        this.simulation = simulation;
        this.message = message;
        this.traceData = traceData;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public SubmissionEntity getSubmission() { return submission; }
    public void setSubmission(SubmissionEntity submission) { this.submission = submission; }

    public SubmissionStatus getStatus() { return status; }
    public void setStatus(SubmissionStatus status) { this.status = status; }

    public String getStdout() { return stdout; }
    public void setStdout(String stdout) { this.stdout = stdout; }

    public String getStderr() { return stderr; }
    public void setStderr(String stderr) { this.stderr = stderr; }

    public String getCompilerOutput() { return compilerOutput; }
    public void setCompilerOutput(String compilerOutput) { this.compilerOutput = compilerOutput; }

    public Integer getExitCode() { return exitCode; }
    public void setExitCode(Integer exitCode) { this.exitCode = exitCode; }

    public Long getExecutionTimeMs() { return executionTimeMs; }
    public void setExecutionTimeMs(Long executionTimeMs) { this.executionTimeMs = executionTimeMs; }

    public Long getMemoryUsedBytes() { return memoryUsedBytes; }
    public void setMemoryUsedBytes(Long memoryUsedBytes) { this.memoryUsedBytes = memoryUsedBytes; }

    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }

    public boolean isSimulation() { return simulation; }
    public void setSimulation(boolean simulation) { this.simulation = simulation; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getTraceData() { return traceData; }
    public void setTraceData(String traceData) { this.traceData = traceData; }
}
