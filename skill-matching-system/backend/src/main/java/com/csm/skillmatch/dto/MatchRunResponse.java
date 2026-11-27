package com.csm.skillmatch.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public record MatchRunResponse(
        Long runId,
        Long requirementId,
        String projectCode,
        String projectName,
        int requirementVersion,
        LocalDateTime runAt,
        String runBy,
        Map<String, Double> scoringWeights,
        List<CandidateMatch> eligibleCandidates,
        List<CandidateMatch> futureAvailability,
        List<CandidateMatch> excludedCandidates) {
}
