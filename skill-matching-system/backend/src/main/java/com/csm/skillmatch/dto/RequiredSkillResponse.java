package com.csm.skillmatch.dto;

public record RequiredSkillResponse(
        Long id,
        Long skillId,
        String skillName,
        boolean mandatory,
        int minProficiency,
        Integer minExperienceMonths) {
}
