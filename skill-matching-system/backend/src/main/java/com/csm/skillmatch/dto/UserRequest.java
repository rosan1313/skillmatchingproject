package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.Role;
import jakarta.validation.constraints.*;

public record UserRequest(
        @NotBlank @Size(min = 3, max = 60)
        @Pattern(regexp = "^[A-Za-z0-9._-]+$", message = "only letters, digits, dot, underscore and hyphen") String username,
        @NotBlank @Size(max = 120) String fullName,
        @Email @Size(max = 150) String email,
        @NotBlank @Size(min = 8, max = 100, message = "must be 8 to 100 characters") String password,
        @NotNull Role role) {
}