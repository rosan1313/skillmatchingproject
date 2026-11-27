package com.csm.skillmatch.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record RequiredSkillRequest(
        @NotNull(message = "Skill is required") Long skillId,
        Boolean mandatory,
        @NotNull(message = "Minimum proficiency is required") @Min(1) @Max(5) Integer minProficiency,
        @Min(0) Integer minExperienceMonths) {
}
