package com.cloudcompile.dto;

import com.cloudcompile.entity.ExecutionResultEntity;
import com.cloudcompile.entity.SubmissionEntity;
import com.cloudcompile.model.ExecutionMetrics;
import com.cloudcompile.model.ExecutionResult;
import com.cloudcompile.model.Language;
import com.cloudcompile.model.Submission;
import com.cloudcompile.model.SubmissionStatus;

import java.time.Instant;

public record SubmissionResponse(
        String id,
        Language language,
        SubmissionStatus status,
        Instant createdAt,
        boolean traceRequested,
        ExecutionResult result
) {
    public static SubmissionResponse from(Submission submission) {
        return new SubmissionResponse(
                submission.getId(),
                submission.getLanguage(),
                submission.getStatus(),
                submission.getCreatedAt(),
                submission.isTraceRequested(),
                submission.getResult()
        );
    }

    public static SubmissionResponse from(SubmissionEntity entity) {
        ExecutionResult result = null;
        if (entity.getExecutionResult() != null) {
            ExecutionResultEntity resEntity = entity.getExecutionResult();
            ExecutionMetrics metrics = null;
            if (resEntity.getExecutionTimeMs() != null) {
                metrics = new ExecutionMetrics(
                        resEntity.getExecutionTimeMs(),
                        resEntity.getMemoryUsedBytes() != null ? resEntity.getMemoryUsedBytes() : 0L,
                        resEntity.getExitCode() != null ? resEntity.getExitCode() : 0,
                        !resEntity.isSimulation()
                );
            }
            result = new ExecutionResult(
                    resEntity.getSubmission().getId(),
                    resEntity.getStatus(),
                    resEntity.getStdout(),
                    resEntity.getStderr(),
                    resEntity.getCompilerOutput(),
                    metrics,
                    resEntity.getCompletedAt(),
                    resEntity.isSimulation(),
                    resEntity.getMessage()
            );
        }

        return new SubmissionResponse(
                entity.getId(),
                Language.fromString(entity.getLanguageId()),
                entity.getStatus(),
                entity.getCreatedAt(),
                entity.isTraceRequested(),
                result
        );
    }
}
