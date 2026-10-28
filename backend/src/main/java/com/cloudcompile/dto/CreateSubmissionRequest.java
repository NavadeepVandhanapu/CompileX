package com.cloudcompile.dto;

import com.cloudcompile.model.Language;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateSubmissionRequest(
        @NotNull(message = "Language is required (java, python, c, cpp)")
        Language language,

        @NotBlank(message = "Source code cannot be blank")
        @Size(max = 65536, message = "Source code exceeds maximum allowed size of 64 KB (65,536 bytes)")
        String sourceCode,

        @Size(max = 262144, message = "Standard input exceeds maximum allowed size of 256 KB (262,144 bytes)")
        String stdin,

        Boolean traceRequested
) {
    public CreateSubmissionRequest {
        if (stdin == null) {
            stdin = "";
        }
        if (traceRequested == null) {
            traceRequested = false;
        }
    }
}
