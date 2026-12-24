package com.tabletap.security;

import com.tabletap.user.Role;

import java.security.Principal;

/** The logged-in user as seen by Spring Security (built from the JWT). */
public record AuthUser(Long id, String email, Role role) implements Principal {

    @Override
    public String getName() {
        return email;
    }
}