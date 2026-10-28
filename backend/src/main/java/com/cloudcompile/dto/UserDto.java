package com.cloudcompile.dto;

import com.cloudcompile.entity.UserEntity;
import java.time.Instant;

public record UserDto(
        String id,
        String username,
        String email,
        String role,
        Instant createdAt
) {
    public static UserDto from(UserEntity entity) {
        return new UserDto(
                entity.getId(),
                entity.getUsername(),
                entity.getEmail(),
                entity.getRole(),
                entity.getCreatedAt()
        );
    }
}
