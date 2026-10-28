package com.cloudcompile.model;

import java.time.Instant;

public record ExecutionResult(
        String submissionId,
        SubmissionStatus status,
        String stdout,
        String stderr,
        String compilerOutput,
        ExecutionMetrics metrics,
        Instant completedAt,
        boolean isSimulation,
        String message
) {
}
