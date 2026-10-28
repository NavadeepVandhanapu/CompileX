package com.cloudcompile.sandbox;

import com.cloudcompile.dto.ExecutionTraceDto;
import com.cloudcompile.model.SubmissionStatus;

/**
 * Result output returned by the sandbox engine after compilation and execution stages.
 */
public record ExecutionOutput(
        SubmissionStatus status,
        String stdout,
        String stderr,
        String compilerOutput,
        Integer exitCode,
        Long executionTimeMs,
        Long memoryUsedBytes,
        boolean isSandboxed,
        String message,
        ExecutionTraceDto trace
) {
    public static ExecutionOutput compilationError(String compilerOutput) {
        return new ExecutionOutput(
                SubmissionStatus.COMPILATION_ERROR,
                "",
                "",
                compilerOutput,
                1,
                0L,
                0L,
                true,
                "Compilation failed",
                null
        );
    }

    public static ExecutionOutput timeout(String stdout, String stderr, long timeMs) {
        return new ExecutionOutput(
                SubmissionStatus.TIMEOUT,
                stdout,
                stderr,
                null,
                137,
                timeMs,
                0L,
                true,
                "Execution timed out",
                null
        );
    }

    public static ExecutionOutput infrastructureError(String reason) {
        return new ExecutionOutput(
                SubmissionStatus.INFRASTRUCTURE_ERROR,
                "",
                reason,
                null,
                -1,
                0L,
                0L,
                false,
                "Infrastructure error: " + reason,
                null
        );
    }
}
