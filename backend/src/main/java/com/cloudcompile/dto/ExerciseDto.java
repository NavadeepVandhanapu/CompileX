package com.cloudcompile.dto;

import java.util.List;

public record ExerciseDto(
        String id,
        String title,
        String category,
        String difficulty,
        String language,
        String description,
        String starterCode,
        List<String> hints,
        String dsaAnimationType
) {
}
