package com.csm.skillmatch.repository;

import com.csm.skillmatch.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {
    boolean existsByNameIgnoreCase(String name);
    Optional<Skill> findByNameIgnoreCase(String name);
}
