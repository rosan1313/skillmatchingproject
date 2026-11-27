package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.Role;
import jakarta.validation.constraints.*;

public record UserUpdateRequest(
        @NotBlank @Size(max = 120) String fullName,
        @Email @Size(max = 150) String email,
        @NotNull Role role,
        boolean active) {
}