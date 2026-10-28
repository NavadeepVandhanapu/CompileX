package com.cloudcompile.dto;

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
}
