package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.MatchCategory;
import com.csm.skillmatch.enums.ResourceStatus;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Fully explainable match outcome for one employee against one requirement (FRD 4.6). */
@Data
@NoArgsConstructor
public class CandidateMatch {
    private Long employeeId;
    private String employeeCode;
    private String name;
    private String designation;
    private String location;
    private ResourceStatus resourceStatus;
    private LocalDate availableFrom;

    private Integer rank;
    private double overallScore;
    private MatchCategory category;
    private String categoryLabel;
    private boolean mandatoryMet;

    private boolean eligible;
    /** True when excluded only because the resource becomes free after the required joining date. */
    private boolean futureOption;
    private String exclusionReason;

    private Map<String, Double> criterionScores = new LinkedHashMap<>();
    private List<String> matchingSkills = new ArrayList<>();
    private List<String> exceedingSkills = new ArrayList<>();
    private List<String> belowLevelSkills = new ArrayList<>();
    private List<String> missingMandatory = new ArrayList<>();
    private List<String> missingPreferred = new ArrayList<>();
    private List<String> transferableSkills = new ArrayList<>();
    private List<SkillGap> gaps = new ArrayList<>();
    private List<String> scoreFactors = new ArrayList<>();
    private List<String> dataNotes = new ArrayList<>();
    private List<String> nextSteps = new ArrayList<>();
    private String explanation;
}
