package com.csm.skillmatch.service;

import com.csm.skillmatch.dto.MatchRunResponse;
import com.csm.skillmatch.dto.MatchRunSummary;

import java.util.List;

public interface MatchingService {
    MatchRunResponse runMatching(Long requirementId, String user);

    MatchRunResponse getRun(Long runId);

    MatchRunResponse getLatestRun(Long requirementId);

    List<MatchRunSummary> getRunHistory(Long requirementId);
}
