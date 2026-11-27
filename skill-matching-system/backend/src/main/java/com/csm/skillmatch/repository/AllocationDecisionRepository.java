package com.csm.skillmatch.repository;

import com.csm.skillmatch.entity.AllocationDecision;
import com.csm.skillmatch.enums.DecisionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface AllocationDecisionRepository extends JpaRepository<AllocationDecision, Long> {
    List<AllocationDecision> findAllByOrderByDecidedAtDescIdDesc();
    List<AllocationDecision> findByRequirementIdOrderByDecidedAtDescIdDesc(Long requirementId);
    boolean existsByRequirementIdAndEmployeeIdAndStatus(Long requirementId, Long employeeId, DecisionStatus status);
    boolean existsByEmployeeIdAndStatusAndRequirementIdNot(Long employeeId, DecisionStatus status, Long requirementId);
    long countByRequirementIdAndStatus(Long requirementId, DecisionStatus status);
    long countByStatusIn(Collection<DecisionStatus> statuses);
    long countByStatus(DecisionStatus status);
}
