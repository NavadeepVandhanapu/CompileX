package com.cloudcompile.dto;

public record AuthResponse(
        String token,
        String userId,
        String username,
        String email
) {
}
