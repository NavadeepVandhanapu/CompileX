package com.cloudcompile.websocket;

import com.cloudcompile.model.SubmissionStatus;

/**
 * Event sent over WebSocket to clients following execution progress.
 */
public record ExecutionStreamEvent(
        String submissionId,
        String eventType, // e.g. "STATUS", "STDOUT", "STDERR", "COMPLETED", "ERROR"
        String payload,
        SubmissionStatus status,
        Long executionTimeMs,
        Integer exitCode
) {
    public static ExecutionStreamEvent statusChange(String submissionId, SubmissionStatus status) {
        return new ExecutionStreamEvent(submissionId, "STATUS", status.name(), status, null, null);
    }

    public static ExecutionStreamEvent completed(String submissionId, SubmissionStatus status,
                                                String stdout, Long executionTimeMs, Integer exitCode) {
        return new ExecutionStreamEvent(submissionId, "COMPLETED", stdout, status, executionTimeMs, exitCode);
    }

    public static ExecutionStreamEvent error(String submissionId, String errorMessage) {
        return new ExecutionStreamEvent(submissionId, "ERROR", errorMessage, SubmissionStatus.INFRASTRUCTURE_ERROR, null, -1);
    }
}
