package com.csm.skillmatch.repository;

import com.csm.skillmatch.entity.EmployeeSkill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EmployeeSkillRepository extends JpaRepository<EmployeeSkill, Long> {
    boolean existsBySkillId(Long skillId);
}
