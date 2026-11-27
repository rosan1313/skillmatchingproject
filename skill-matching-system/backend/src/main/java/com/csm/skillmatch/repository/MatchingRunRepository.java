package com.csm.skillmatch.repository;

import com.csm.skillmatch.entity.MatchingRun;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MatchingRunRepository extends JpaRepository<MatchingRun, Long> {
    Optional<MatchingRun> findFirstByRequirementIdOrderByRunAtDescIdDesc(Long requirementId);
    List<MatchingRun> findByRequirementIdOrderByRunAtDescIdDesc(Long requirementId);
    Optional<MatchingRun> findFirstByOrderByRunAtDescIdDesc();
}
