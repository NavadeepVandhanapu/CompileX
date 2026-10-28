package com.cloudcompile.model;

public record ExecutionMetrics(
        long executionTimeMs,
        long memoryUsedBytes,
        int exitCode,
        boolean sandboxed
) {
}
