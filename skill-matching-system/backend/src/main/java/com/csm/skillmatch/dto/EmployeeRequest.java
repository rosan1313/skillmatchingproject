package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.ResourceStatus;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record EmployeeRequest(
        @NotBlank(message = "Employee code is required") @Size(max = 30) String employeeCode,
        @NotBlank(message = "Employee name is required") @Size(max = 120) String name,
        @Size(max = 100) String designation,
        @Size(max = 100) String department,
        @Size(max = 100) String location,
        @NotNull(message = "Resource status is required") ResourceStatus resourceStatus,
        LocalDate availableFrom,
        @DecimalMin("0") @DecimalMax("100") Double assessmentScore,
        @Size(max = 500) String certifications,
        @Size(max = 1000) String projectExperience) {
}
