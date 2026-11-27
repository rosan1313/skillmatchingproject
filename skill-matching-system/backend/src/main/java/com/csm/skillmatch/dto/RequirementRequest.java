package com.csm.skillmatch.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record RequirementRequest(
        @NotBlank(message = "Project code is required") @Size(max = 30) String projectCode,
        @NotBlank(message = "Project name is required") @Size(max = 150) String projectName,
        @Size(max = 1000) String description,
        @Size(max = 100) String businessDomain,
        @Size(max = 100) String location,
        @Size(max = 50) String workMode,
        @Min(1) Integer durationMonths,
        @NotNull(message = "Number of resources is required") @Min(1) Integer headcount,
        LocalDate joiningDate,
        @Size(max = 20) String priority,
        Boolean locationMandatory,
        @NotEmpty(message = "At least one required skill must be defined") @Valid List<RequiredSkillRequest> skills) {
}
