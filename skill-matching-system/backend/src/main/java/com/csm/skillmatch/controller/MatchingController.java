package com.csm.skillmatch.controller;

import com.csm.skillmatch.dto.MatchRunResponse;
import com.csm.skillmatch.dto.MatchRunSummary;
import com.csm.skillmatch.service.MatchingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/matching")
@RequiredArgsConstructor
public class MatchingController {

    private final MatchingService matchingService;

    /** Execute the matching engine for a submitted requirement. */
    @PostMapping("/requirements/{requirementId}/run")
    public MatchRunResponse run(@PathVariable Long requirementId,
                                @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return matchingService.runMatching(requirementId, user);
    }

    @GetMapping("/requirements/{requirementId}/latest")
    public MatchRunResponse latest(@PathVariable Long requirementId) {
        return matchingService.getLatestRun(requirementId);
    }

    @GetMapping("/requirements/{requirementId}/runs")
    public List<MatchRunSummary> history(@PathVariable Long requirementId) {
        return matchingService.getRunHistory(requirementId);
    }

    @GetMapping("/runs/{runId}")
    public MatchRunResponse getRun(@PathVariable Long runId) {
        return matchingService.getRun(runId);
    }
}
