package com.tabletap.auth.dto;

import com.tabletap.user.Role;

public record UserInfo(Long id, String fullName, String email, Role role, Long restaurantId) {
}