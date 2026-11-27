package com.csm.skillmatch.service;

import com.csm.skillmatch.dto.DecisionRequest;
import com.csm.skillmatch.dto.DecisionResponse;
import com.csm.skillmatch.dto.DeploymentRequest;
import com.csm.skillmatch.dto.FeedbackRequest;

import java.util.List;

public interface AllocationDecisionService {
    DecisionResponse record(DecisionRequest request, String user);

    List<DecisionResponse> getAll(Long requirementId);

    DecisionResponse markDeployed(Long decisionId, DeploymentRequest request, String user);

    DecisionResponse addFeedback(Long decisionId, FeedbackRequest request, String user);
}
