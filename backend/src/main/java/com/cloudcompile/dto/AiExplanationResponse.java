package com.cloudcompile.dto;

import java.util.List;

public record AiExplanationResponse(
        String summary,
        List<String> stepByStepExplanation,
        List<String> suggestedFixes,
        String complexityTime,
        String complexitySpace,
        String providerName,
        boolean isMock
) {
}
