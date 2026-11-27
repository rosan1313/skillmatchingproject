package com.csm.skillmatch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PasswordResetRequest(
        @NotBlank @Size(min = 8, max = 100, message = "must be 8 to 100 characters") String newPassword) {
}