package com.cloudcompile.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateSavedProgramRequest(
        @NotBlank(message = "Title cannot be blank")
        @Size(max = 128, message = "Title cannot exceed 128 characters")
        String title,

        @NotBlank(message = "Source code cannot be blank")
        @Size(max = 65536, message = "Source code cannot exceed 64 KB")
        String sourceCode,

        @Size(max = 262144, message = "Stdin cannot exceed 256 KB")
        String stdin
) {
}
