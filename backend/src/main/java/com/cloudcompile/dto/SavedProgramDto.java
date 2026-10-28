package com.cloudcompile.dto;

import com.cloudcompile.entity.SavedProgramEntity;
import java.time.Instant;

public record SavedProgramDto(
        String id,
        String title,
        String languageId,
        String sourceCode,
        String stdin,
        Instant createdAt,
        Instant updatedAt
) {
    public static SavedProgramDto from(SavedProgramEntity entity) {
        return new SavedProgramDto(
                entity.getId(),
                entity.getTitle(),
                entity.getLanguageId(),
                entity.getSourceCode(),
                entity.getStdin(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
