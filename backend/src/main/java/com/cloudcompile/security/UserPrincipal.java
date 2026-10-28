package com.cloudcompile.security;

import java.security.Principal;

public record UserPrincipal(
        String id,
        String username,
        String role
) implements Principal {
    @Override
    public String getName() {
        return username;
    }
}
