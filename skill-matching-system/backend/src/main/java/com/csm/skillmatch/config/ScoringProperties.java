package com.csm.skillmatch.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;

/** Configurable scoring model (FRD 4.3 / 4.5). Bound from "matching.*" in application.properties. */
@Data
@Component
@ConfigurationProperties(prefix = "matching")
public class ScoringProperties {

    private double weightSkillCoverage = 40;
    private double weightProficiency = 25;
    private double weightExperience = 15;
    private double weightEvidence = 10;
    private double weightAvailability = 10;

    private double mandatoryWeight = 2.0;
    private double transferableCredit = 0.4;

    private double strongThreshold = 80;
    private double potentialThreshold = 65;
    private double developmentThreshold = 50;

    public double totalWeight() {
        return weightSkillCoverage + weightProficiency + weightExperience + weightEvidence + weightAvailability;
    }

    public Map<String, Double> weightsAsMap() {
        Map<String, Double> map = new LinkedHashMap<>();
        map.put("Skill coverage", weightSkillCoverage);
        map.put("Proficiency match", weightProficiency);
        map.put("Relevant experience", weightExperience);
        map.put("Evidence validation", weightEvidence);
        map.put("Availability alignment", weightAvailability);
        return map;
    }
}
