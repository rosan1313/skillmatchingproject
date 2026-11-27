package com.csm.skillmatch.dto;

import java.time.LocalDateTime;

public record MatchRunSummary(Long runId, int requirementVersion, LocalDateTime runAt, String runBy) {
}
