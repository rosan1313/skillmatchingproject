package com.csm.skillmatch.dto;

import java.time.LocalDateTime;
import java.util.List;

public record DashboardSummary(
        long totalEmployees,
        long benchResources,
        long allocatedResources,
        long partiallyAvailableResources,
        long unavailableResources,
        long draftRequirements,
        long activeRequirements,
        long closedRequirements,
        long awaitingReview,
        long confirmedAllocations,
        LocalDateTime lastMatchingRun,
        List<NameCount> mostRequestedSkills) {
}
