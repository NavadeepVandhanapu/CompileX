package com.cloudcompile.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AiExplanationRequest(
        @NotBlank(message = "Language is required")
        String language,

        @NotBlank(message = "Source code cannot be blank")
        @Size(max = 65536, message = "Source code exceeds maximum size limit")
        String sourceCode,

        String errorMessage,
        String context,
        Boolean allowExternalAi
) {
    public AiExplanationRequest(String language, String sourceCode, String errorMessage, String context) {
        this(language, sourceCode, errorMessage, context, false);
    }

    public boolean isExternalAiAllowed() {
        return Boolean.TRUE.equals(allowExternalAi);
    }
}
