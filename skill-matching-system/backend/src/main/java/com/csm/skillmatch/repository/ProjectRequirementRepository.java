package com.csm.skillmatch.repository;

import com.csm.skillmatch.entity.ProjectRequirement;
import com.csm.skillmatch.enums.RequirementStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRequirementRepository extends JpaRepository<ProjectRequirement, Long> {
    boolean existsByProjectCode(String projectCode);
    List<ProjectRequirement> findByStatusOrderByIdDesc(RequirementStatus status);
    List<ProjectRequirement> findAllByOrderByIdDesc();
    long countByStatus(RequirementStatus status);
}
