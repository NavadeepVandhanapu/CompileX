package com.cloudcompile.entity;

import com.cloudcompile.model.Language;
import com.cloudcompile.model.SubmissionStatus;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "submissions")
public class SubmissionEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "language_id", nullable = false, length = 32)
    private String languageId;

    @Column(name = "source_code", nullable = false, columnDefinition = "TEXT")
    private String sourceCode;

    @Column(columnDefinition = "TEXT")
    private String stdin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private SubmissionStatus status = SubmissionStatus.QUEUED;

    @Column(name = "is_trace_requested", nullable = false)
    private boolean traceRequested = false;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @OneToOne(mappedBy = "submission", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private ExecutionResultEntity executionResult;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private UserEntity user;

    public SubmissionEntity() {}

    public SubmissionEntity(String id, Language language, String sourceCode, String stdin, boolean traceRequested) {
        this.id = id;
        this.languageId = language.getId();
        this.sourceCode = sourceCode;
        this.stdin = stdin != null ? stdin : "";
        this.traceRequested = traceRequested;
        this.status = SubmissionStatus.QUEUED;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getLanguageId() { return languageId; }
    public void setLanguageId(String languageId) { this.languageId = languageId; }

    public String getSourceCode() { return sourceCode; }
    public void setSourceCode(String sourceCode) { this.sourceCode = sourceCode; }

    public String getStdin() { return stdin; }
    public void setStdin(String stdin) { this.stdin = stdin; }

    public SubmissionStatus getStatus() { return status; }
    public void setStatus(SubmissionStatus status) {
        this.status = status;
        this.updatedAt = Instant.now();
    }

    public boolean isTraceRequested() { return traceRequested; }
    public void setTraceRequested(boolean traceRequested) { this.traceRequested = traceRequested; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

    public ExecutionResultEntity getExecutionResult() { return executionResult; }
    public void setExecutionResult(ExecutionResultEntity executionResult) {
        this.executionResult = executionResult;
        if (executionResult != null) {
            executionResult.setSubmission(this);
        }
    }

    public UserEntity getUser() { return user; }
    public void setUser(UserEntity user) { this.user = user; }
}
