package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.ValidationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SkillValidationRequest(
        @NotNull(message = "Validation status is required") ValidationStatus status,
        @Size(max = 1000) String evidence) {
}
