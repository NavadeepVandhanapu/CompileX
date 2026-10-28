package com.cloudcompile.sandbox;

/**
 * Encapsulates the execution parameters passed to the sandbox engine.
 */
public record ExecutionCommand(
        String submissionId,
        String language,
        String sourceCode,
        String stdin,
        boolean traceRequested,
        int timeoutSeconds,
        int memoryLimitMb,
        int maxOutputBytes,
        int maxTraceSteps
) {
}
