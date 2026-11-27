package com.csm.skillmatch.controller;

import com.csm.skillmatch.dto.DecisionRequest;
import com.csm.skillmatch.dto.DecisionResponse;
import com.csm.skillmatch.dto.DeploymentRequest;
import com.csm.skillmatch.dto.FeedbackRequest;
import com.csm.skillmatch.service.AllocationDecisionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/decisions")
@RequiredArgsConstructor
public class AllocationDecisionController {

    private final AllocationDecisionService decisionService;

    @GetMapping
    public List<DecisionResponse> getAll(@RequestParam(required = false) Long requirementId) {
        return decisionService.getAll(requirementId);
    }

    @PostMapping
    public ResponseEntity<DecisionResponse> record(@Valid @RequestBody DecisionRequest request,
                                                   @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return ResponseEntity.status(HttpStatus.CREATED).body(decisionService.record(request, user));
    }

    @PatchMapping("/{id}/deployment")
    public DecisionResponse deployment(@PathVariable Long id, @Valid @RequestBody DeploymentRequest request,
                                       @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return decisionService.markDeployed(id, request, user);
    }

    @PatchMapping("/{id}/feedback")
    public DecisionResponse feedback(@PathVariable Long id, @Valid @RequestBody FeedbackRequest request,
                                     @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return decisionService.addFeedback(id, request, user);
    }
}
