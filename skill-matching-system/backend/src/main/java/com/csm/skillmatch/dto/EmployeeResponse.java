package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.ResourceStatus;

import java.time.LocalDate;
import java.util.List;

public record EmployeeResponse(
        Long id,
        String employeeCode,
        String name,
        String designation,
        String department,
        String location,
        ResourceStatus resourceStatus,
        LocalDate availableFrom,
        Double assessmentScore,
        String certifications,
        String projectExperience,
        List<EmployeeSkillResponse> skills) {
}
