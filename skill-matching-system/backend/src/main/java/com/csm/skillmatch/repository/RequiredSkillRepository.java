package com.csm.skillmatch.repository;

import com.csm.skillmatch.entity.RequiredSkill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RequiredSkillRepository extends JpaRepository<RequiredSkill, Long> {
    boolean existsBySkillId(Long skillId);

    @Query("select rs.skill.name, count(rs) from RequiredSkill rs group by rs.skill.name order by count(rs) desc")
    List<Object[]> countRequestsPerSkill();
}
