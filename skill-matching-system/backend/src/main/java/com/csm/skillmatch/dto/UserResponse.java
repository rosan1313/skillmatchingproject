package com.csm.skillmatch.dto;

import com.csm.skillmatch.entity.AppUser;
import com.csm.skillmatch.enums.Role;
import java.time.LocalDateTime;

public record UserResponse(Long id, String username, String fullName, String email, Role role,
                           boolean active, LocalDateTime lastLoginAt) {
    public static UserResponse from(AppUser u) {
        return new UserResponse(u.getId(), u.getUsername(), u.getFullName(), u.getEmail(),
                u.getRole(), u.isActive(), u.getLastLoginAt());
    }
}