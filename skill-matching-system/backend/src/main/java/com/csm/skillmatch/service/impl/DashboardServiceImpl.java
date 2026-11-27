package com.csm.skillmatch.service.impl;

import com.csm.skillmatch.dto.DashboardSummary;
import com.csm.skillmatch.dto.NameCount;
import com.csm.skillmatch.entity.MatchingRun;
import com.csm.skillmatch.enums.DecisionStatus;
import com.csm.skillmatch.enums.RequirementStatus;
import com.csm.skillmatch.enums.ResourceStatus;
import com.csm.skillmatch.repository.*;
import com.csm.skillmatch.service.DashboardService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final EmployeeRepository employeeRepository;
    private final ProjectRequirementRepository requirementRepository;
    private final RequiredSkillRepository requiredSkillRepository;
    private final AllocationDecisionRepository decisionRepository;
    private final MatchingRunRepository runRepository;

    @Override
    @Transactional(readOnly = true)
    public DashboardSummary getSummary() {
        log.debug("Building dashboard summary");
        List<NameCount> topSkills = requiredSkillRepository.countRequestsPerSkill().stream()
                .limit(6)
                .map(row -> new NameCount((String) row[0], ((Number) row[1]).longValue()))
                .toList();

        return new DashboardSummary(
                employeeRepository.count(),
                employeeRepository.countByResourceStatus(ResourceStatus.BENCH),
                employeeRepository.countByResourceStatus(ResourceStatus.ALLOCATED),
                employeeRepository.countByResourceStatus(ResourceStatus.PARTIALLY_AVAILABLE),
                employeeRepository.countByResourceStatus(ResourceStatus.UNAVAILABLE),
                requirementRepository.countByStatus(RequirementStatus.DRAFT),
                requirementRepository.countByStatus(RequirementStatus.SUBMITTED),
                requirementRepository.countByStatus(RequirementStatus.CLOSED),
                decisionRepository.countByStatusIn(Set.of(DecisionStatus.SHORTLISTED, DecisionStatus.UNDER_REVIEW)),
                decisionRepository.countByStatus(DecisionStatus.ALLOCATION_CONFIRMED),
                runRepository.findFirstByOrderByRunAtDescIdDesc().map(MatchingRun::getRunAt).orElse(null),
                topSkills);
    }
}
