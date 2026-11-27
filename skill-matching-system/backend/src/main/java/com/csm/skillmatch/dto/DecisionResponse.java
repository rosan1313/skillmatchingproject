package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.DecisionStatus;

import java.time.LocalDateTime;

public record DecisionResponse(
        Long id,
        Long requirementId,
        String projectCode,
        String projectName,
        Long employeeId,
        String employeeCode,
        String employeeName,
        Long matchingRunId,
        DecisionStatus status,
        String reason,
        String comments,
        String decidedBy,
        LocalDateTime decidedAt,
        Boolean deployed,
        Integer feedbackRating,
        String feedbackComments) {
}
