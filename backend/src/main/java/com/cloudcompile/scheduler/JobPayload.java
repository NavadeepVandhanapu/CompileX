package com.cloudcompile.scheduler;

import java.io.Serializable;
import java.time.Instant;

public record JobPayload(
        String submissionId,
        String language,
        String sourceCode,
        String stdin,
        boolean traceRequested,
        int timeoutSeconds,
        int memoryMb,
        int maxOutputBytes,
        Instant createdAt
) implements Serializable {
}
