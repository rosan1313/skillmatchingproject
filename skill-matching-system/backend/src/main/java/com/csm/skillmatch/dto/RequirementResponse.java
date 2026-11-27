package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.RequirementStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record RequirementResponse(
        Long id,
        String projectCode,
        String projectName,
        String description,
        String businessDomain,
        String location,
        String workMode,
        Integer durationMonths,
        int headcount,
        LocalDate joiningDate,
        String priority,
        boolean locationMandatory,
        RequirementStatus status,
        int version,
        String createdBy,
        LocalDateTime createdAt,
        List<RequiredSkillResponse> skills) {
}
