package com.csm.skillmatch.service.impl;

import com.csm.skillmatch.dto.DecisionRequest;
import com.csm.skillmatch.dto.DecisionResponse;
import com.csm.skillmatch.dto.DeploymentRequest;
import com.csm.skillmatch.dto.FeedbackRequest;
import com.csm.skillmatch.entity.AllocationDecision;
import com.csm.skillmatch.entity.Employee;
import com.csm.skillmatch.entity.ProjectRequirement;
import com.csm.skillmatch.enums.DecisionStatus;
import com.csm.skillmatch.enums.RequirementStatus;
import com.csm.skillmatch.enums.ResourceStatus;
import com.csm.skillmatch.exception.BadRequestException;
import com.csm.skillmatch.exception.ConflictException;
import com.csm.skillmatch.exception.ResourceNotFoundException;
import com.csm.skillmatch.repository.AllocationDecisionRepository;
import com.csm.skillmatch.repository.EmployeeRepository;
import com.csm.skillmatch.repository.ProjectRequirementRepository;
import com.csm.skillmatch.service.AllocationDecisionService;
import com.csm.skillmatch.service.AuditService;
import com.csm.skillmatch.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AllocationDecisionServiceImpl implements AllocationDecisionService {

    private final AllocationDecisionRepository decisionRepository;
    private final ProjectRequirementRepository requirementRepository;
    private final EmployeeRepository employeeRepository;
    private final AuditService auditService;

    @Override
    @Transactional
    public DecisionResponse record(DecisionRequest request, String user) {
        ProjectRequirement req = requirementRepository.findById(request.requirementId())
                .orElseThrow(() -> new ResourceNotFoundException("Project requirement", request.requirementId()));
        Employee emp = employeeRepository.findById(request.employeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", request.employeeId()));
        DecisionStatus status = request.status();
        log.info("Decision {} for {} on {} by {}", status, emp.getEmployeeCode(), req.getProjectCode(), user);

        if (req.getStatus() == RequirementStatus.CLOSED) {
            throw new BadRequestException("The requirement is closed; no further decisions can be recorded");
        }
        if ((status == DecisionStatus.REJECTED || status == DecisionStatus.DEFERRED)
                && (request.reason() == null || request.reason().isBlank())) {
            throw new BadRequestException("A reason is mandatory when a recommendation is rejected or deferred");
        }
        if (status == DecisionStatus.ALLOCATION_CONFIRMED) {
            confirmAllocation(req, emp);
        }

        AllocationDecision decision = new AllocationDecision();
        decision.setRequirement(req);
        decision.setEmployee(emp);
        decision.setMatchingRunId(request.matchingRunId());
        decision.setStatus(status);
        decision.setReason(request.reason());
        decision.setComments(request.comments());
        decision.setDecidedBy(user);
        decision.setDecidedAt(LocalDateTime.now());
        AllocationDecision saved = decisionRepository.save(decision);

        auditService.record(user, "DECISION_" + status, "AllocationDecision", saved.getId(),
                emp.getEmployeeCode() + " on " + req.getProjectCode()
                        + (request.reason() == null ? "" : " - " + request.reason()));
        return EntityMapper.toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DecisionResponse> getAll(Long requirementId) {
        List<AllocationDecision> list = requirementId == null
                ? decisionRepository.findAllByOrderByDecidedAtDescIdDesc()
                : decisionRepository.findByRequirementIdOrderByDecidedAtDescIdDesc(requirementId);
        return list.stream().map(EntityMapper::toDto).toList();
    }

    @Override
    @Transactional
    public DecisionResponse markDeployed(Long decisionId, DeploymentRequest request, String user) {
        AllocationDecision decision = find(decisionId);
        if (decision.getStatus() != DecisionStatus.ALLOCATION_CONFIRMED) {
            throw new BadRequestException("Deployment can only be recorded for confirmed allocations");
        }
        decision.setDeployed(request.deployed());
        auditService.record(user, "DEPLOYMENT", "AllocationDecision", decisionId, "Deployed = " + request.deployed());
        return EntityMapper.toDto(decisionRepository.save(decision));
    }

    @Override
    @Transactional
    public DecisionResponse addFeedback(Long decisionId, FeedbackRequest request, String user) {
        AllocationDecision decision = find(decisionId);
        decision.setFeedbackRating(request.rating());
        decision.setFeedbackComments(request.comments());
        auditService.record(user, "FEEDBACK", "AllocationDecision", decisionId, "Rating " + request.rating() + "/5");
        return EntityMapper.toDto(decisionRepository.save(decision));
    }

    /** Final allocation needs prior acceptance and must pass the conflict checks (FR-DEC-04/05). */
    private void confirmAllocation(ProjectRequirement req, Employee emp) {
        if (!decisionRepository.existsByRequirementIdAndEmployeeIdAndStatus(req.getId(), emp.getId(), DecisionStatus.ACCEPTED)) {
            throw new BadRequestException("Allocation can only be confirmed after the candidate has been accepted");
        }
        if (decisionRepository.existsByRequirementIdAndEmployeeIdAndStatus(req.getId(), emp.getId(), DecisionStatus.ALLOCATION_CONFIRMED)) {
            throw new ConflictException(emp.getName() + " is already confirmed for this requirement");
        }
        if (decisionRepository.existsByEmployeeIdAndStatusAndRequirementIdNot(emp.getId(), DecisionStatus.ALLOCATION_CONFIRMED, req.getId())) {
            throw new ConflictException("Allocation conflict: " + emp.getName() + " is already confirmed on another requirement");
        }
        long confirmed = decisionRepository.countByRequirementIdAndStatus(req.getId(), DecisionStatus.ALLOCATION_CONFIRMED);
        if (confirmed >= req.getHeadcount()) {
            throw new BadRequestException("The requirement is already fully staffed (" + req.getHeadcount() + " resources)");
        }
        // reflect the allocation locally (the ERP is never modified - FRD out of scope)
        emp.setResourceStatus(ResourceStatus.ALLOCATED);
        if (req.getJoiningDate() != null && req.getDurationMonths() != null) {
            emp.setAvailableFrom(req.getJoiningDate().plusMonths(req.getDurationMonths()));
        }
        employeeRepository.save(emp);
    }

    private AllocationDecision find(Long id) {
        return decisionRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Allocation decision", id));
    }
}
