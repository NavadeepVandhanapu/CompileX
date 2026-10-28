package com.cloudcompile.model;

import java.time.Instant;
import java.util.UUID;

public class Submission {
    private final String id;
    private final Language language;
    private final String sourceCode;
    private final String stdin;
    private final boolean traceRequested;
    private final Instant createdAt;
    private volatile SubmissionStatus status;
    private volatile ExecutionResult result;

    public Submission(String id, Language language, String sourceCode, String stdin, boolean traceRequested) {
        this.id = id != null ? id : UUID.randomUUID().toString();
        this.language = language;
        this.sourceCode = sourceCode;
        this.stdin = stdin != null ? stdin : "";
        this.traceRequested = traceRequested;
        this.createdAt = Instant.now();
        this.status = SubmissionStatus.QUEUED;
    }

    public String getId() {
        return id;
    }

    public Language getLanguage() {
        return language;
    }

    public String getSourceCode() {
        return sourceCode;
    }

    public String getStdin() {
        return stdin;
    }

    public boolean isTraceRequested() {
        return traceRequested;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public SubmissionStatus getStatus() {
        return status;
    }

    public void setStatus(SubmissionStatus status) {
        this.status = status;
    }

    public ExecutionResult getResult() {
        return result;
    }

    public void setResult(ExecutionResult result) {
        this.result = result;
    }
}
