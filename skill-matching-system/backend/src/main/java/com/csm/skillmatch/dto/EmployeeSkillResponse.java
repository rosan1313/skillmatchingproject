package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.SkillTier;
import com.csm.skillmatch.enums.ValidationStatus;

import java.time.LocalDate;

public record EmployeeSkillResponse(
        Long id,
        Long skillId,
        String skillName,
        SkillTier tier,
        int proficiency,
        Integer experienceMonths,
        ValidationStatus validationStatus,
        String evidence,
        String source,
        LocalDate lastUpdated) {
}
