package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.SkillTier;
import com.csm.skillmatch.enums.ValidationStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record EmployeeSkillRequest(
        @NotNull(message = "Skill is required") Long skillId,
        @NotNull(message = "Skill tier is required") SkillTier tier,
        @NotNull(message = "Proficiency is required") @Min(1) @Max(5) Integer proficiency,
        @Min(0) Integer experienceMonths,
        ValidationStatus validationStatus,
        @Size(max = 1000) String evidence,
        @Size(max = 100) String source) {
}
