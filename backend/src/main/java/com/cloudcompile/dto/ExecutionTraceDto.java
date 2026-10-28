package com.cloudcompile.dto;

import java.util.List;

public record ExecutionTraceDto(
        String submissionId,
        String language,
        int totalSteps,
        boolean truncated,
        List<TraceStepDto> steps
) {
}
