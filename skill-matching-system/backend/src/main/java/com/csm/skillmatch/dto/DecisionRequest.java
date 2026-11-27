package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.DecisionStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DecisionRequest(
        @NotNull(message = "Requirement is required") Long requirementId,
        @NotNull(message = "Employee is required") Long employeeId,
        Long matchingRunId,
        @NotNull(message = "Decision status is required") DecisionStatus status,
        @Size(max = 1000) String reason,
        @Size(max = 1000) String comments) {
}
