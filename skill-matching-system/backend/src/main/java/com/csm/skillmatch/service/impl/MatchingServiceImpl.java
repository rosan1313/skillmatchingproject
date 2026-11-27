package com.csm.skillmatch.service.impl;

import com.csm.skillmatch.config.ScoringProperties;
import com.csm.skillmatch.dto.*;
import com.csm.skillmatch.entity.*;
import com.csm.skillmatch.enums.*;
import com.csm.skillmatch.exception.BadRequestException;
import com.csm.skillmatch.exception.ResourceNotFoundException;
import com.csm.skillmatch.repository.*;
import com.csm.skillmatch.service.AuditService;
import com.csm.skillmatch.service.GeminiMatchingService;
import com.csm.skillmatch.service.MatchingService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Deterministic, explainable matching engine (FRD module 4).
 * <p>
 * Pipeline: eligibility filter -> skill comparison (exact / transferable / missing) -> five criterion scores
 * -> weighted score -> category -> ranking. Mandatory constraints are evaluated separately: a failed
 * mandatory skill caps the category and ranks the candidate below those who meet every mandatory skill.
 * Related ("transferable") skills earn only partial coverage credit and never count as proficiency.
 * An LLM can later be plugged in behind SkillSimilarityProvider-style logic (see {@link #related}) without
 * touching scoring, eligibility or audit - that separation is intentional (FRD section 9).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MatchingServiceImpl implements MatchingService {

    private static final double NEUTRAL_MISSING_DATA_SCORE = 50.0;

    private final ProjectRequirementRepository requirementRepository;
    private final EmployeeRepository employeeRepository;
    private final MatchingRunRepository runRepository;
    private final MatchingResultRepository resultRepository;
    private final ScoringProperties props;
    private final ObjectMapper objectMapper;
    private final AuditService auditService;
    
    private final GeminiMatchingService geminiMatchingService;

    private record Eligibility(boolean eligible, boolean future, String reason) {
    }

    @Override
    @Transactional
    public MatchRunResponse runMatching(Long requirementId, String user) {
        log.info("Matching run requested for requirement id={} by {}", requirementId, user);
        ProjectRequirement req = requirementRepository.findById(requirementId)
                .orElseThrow(() -> new ResourceNotFoundException("Project requirement", requirementId));

        if (req.getStatus() != RequirementStatus.SUBMITTED) {
            throw new BadRequestException("Matching can only run for submitted (approved) requirements. Current status: "
                    + req.getStatus());
        }
        if (req.getRequiredSkills().isEmpty()) {
            throw new BadRequestException("The requirement has no required skills");
        }
        List<Employee> employees = employeeRepository.findAll();
        if (employees.isEmpty()) {
            throw new BadRequestException("No employee profiles are available for matching");
        }


         List<CandidateMatch> all = new ArrayList<>();

          for (Employee employee : employees) {

           // Step 1: Existing Java engine evaluates the employee.
          CandidateMatch candidate = evaluate(employee, req);

           // Step 2: Gemini generates an additional explanation.
           // It does not change score, rank or eligibility.
          candidate.setExplanation(
          geminiMatchingService.explain(candidate)
           );

           // Step 3: Keep the result for your existing ranking logic.
           all.add(candidate);
           }


        // rank eligible candidates: mandatory-met first, then score, then name
        Comparator<CandidateMatch> order = Comparator
                .comparing(CandidateMatch::isMandatoryMet, Comparator.reverseOrder())
                .thenComparing(CandidateMatch::getOverallScore, Comparator.reverseOrder())
                .thenComparing(CandidateMatch::getName);
        List<CandidateMatch> eligible = all.stream().filter(CandidateMatch::isEligible).sorted(order).toList();
        int rank = 1;
        for (CandidateMatch c : eligible) {
            c.setRank(rank++);
        }

        MatchingRun run = new MatchingRun();
        run.setRequirement(req);
        run.setRequirementVersion(req.getVersion());
        run.setRunAt(LocalDateTime.now());
        run.setRunBy(user);
        run.setScoringConfig(toJson(props.weightsAsMap()));
        MatchingRun savedRun = runRepository.save(run);

        Map<Long, Employee> byId = employees.stream().collect(Collectors.toMap(Employee::getId, Function.identity()));
        List<MatchingResult> results = new ArrayList<>();
        for (CandidateMatch c : all) {
            MatchingResult r = new MatchingResult();
            r.setRun(savedRun);
            r.setEmployee(byId.get(c.getEmployeeId()));
            r.setRankPosition(c.getRank());
            r.setOverallScore(c.getOverallScore());
            r.setCategory(c.getCategory());
            r.setEligible(c.isEligible());
            r.setDetailJson(toJson(c));
            results.add(r);
        }
        resultRepository.saveAll(results);

        auditService.record(user, "MATCHING_RUN", "ProjectRequirement", requirementId,
                "Run " + savedRun.getId() + ": " + eligible.size() + " eligible of " + all.size() + " resources");
        log.info("Matching run {} finished for {} - {} eligible, {} evaluated", savedRun.getId(), req.getProjectCode(),
                eligible.size(), all.size());
        return buildResponse(savedRun, all);
    }

    @Override
    @Transactional(readOnly = true)
    public MatchRunResponse getRun(Long runId) {
        MatchingRun run = runRepository.findById(runId).orElseThrow(() -> new ResourceNotFoundException("Matching run", runId));
        return buildResponse(run, loadCandidates(run));
    }

    @Override
    @Transactional(readOnly = true)
    public MatchRunResponse getLatestRun(Long requirementId) {
        MatchingRun run = runRepository.findFirstByRequirementIdOrderByRunAtDescIdDesc(requirementId)
                .orElseThrow(() -> new ResourceNotFoundException("No matching run exists yet for requirement id: " + requirementId));
        return buildResponse(run, loadCandidates(run));
    }

    @Override
    @Transactional(readOnly = true)
    public List<MatchRunSummary> getRunHistory(Long requirementId) {
        return runRepository.findByRequirementIdOrderByRunAtDescIdDesc(requirementId).stream()
                .map(r -> new MatchRunSummary(r.getId(), r.getRequirementVersion(), r.getRunAt(), r.getRunBy()))
                .toList();
    }

    // ------------------------------------------------------------------ evaluation

    private CandidateMatch evaluate(Employee emp, ProjectRequirement req) {
        CandidateMatch c = new CandidateMatch();
        c.setEmployeeId(emp.getId());
        c.setEmployeeCode(emp.getEmployeeCode());
        c.setName(emp.getName());
        c.setDesignation(emp.getDesignation());
        c.setLocation(emp.getLocation());
        c.setResourceStatus(emp.getResourceStatus());
        c.setAvailableFrom(emp.getAvailableFrom());

        Eligibility eligibility = checkEligibility(emp, req);
        c.setEligible(eligibility.eligible());
        c.setFutureOption(eligibility.future());
        c.setExclusionReason(eligibility.reason());

        Map<Long, EmployeeSkill> owned = emp.getSkills().stream()
                .collect(Collectors.toMap(s -> s.getSkill().getId(), Function.identity(), (a, b) -> a));

        double totalWeight = 0;
        double coverageSum = 0;
        double proficiencySum = 0;
        List<Double> experienceScores = new ArrayList<>();
        List<Double> evidenceScores = new ArrayList<>();
        boolean mandatoryMet = true;
        int metAtLevel = 0;
        int requiredCount = req.getRequiredSkills().size();

        for (RequiredSkill rs : req.getRequiredSkills()) {
            Skill skill = rs.getSkill();
            double weight = rs.isMandatory() ? props.getMandatoryWeight() : 1.0;
            totalWeight += weight;
            EmployeeSkill es = owned.get(skill.getId());

            if (es != null) {
                coverageSum += weight;
                proficiencySum += weight * Math.min(1.0, (double) es.getProficiency() / rs.getMinProficiency());
                c.getMatchingSkills().add(skill.getName() + " (" + es.getProficiency() + "/" + rs.getMinProficiency() + ")");

                if (es.getProficiency() >= rs.getMinProficiency()) {
                    metAtLevel++;
                    if (es.getProficiency() > rs.getMinProficiency()) {
                        c.getExceedingSkills().add(skill.getName() + " (" + es.getProficiency() + "/" + rs.getMinProficiency() + ")");
                    }
                } else {
                    c.getBelowLevelSkills().add(skill.getName() + " (" + es.getProficiency() + "/" + rs.getMinProficiency() + ")");
                    c.getGaps().add(new SkillGap(skill.getName(), GapType.BELOW_LEVEL, rs.isMandatory(),
                            rs.getMinProficiency(), es.getProficiency(),
                            "Raise " + skill.getName() + " from " + es.getProficiency() + " to " + rs.getMinProficiency()
                                    + ". " + learningAction(skill),
                            "Practical assignment"));
                    if (rs.isMandatory()) {
                        mandatoryMet = false;
                    }
                }

                if (rs.getMinExperienceMonths() != null && rs.getMinExperienceMonths() > 0) {
                    if (es.getExperienceMonths() == null) {
                        experienceScores.add(NEUTRAL_MISSING_DATA_SCORE);
                        c.getDataNotes().add("Experience in " + skill.getName() + " is not recorded (neutral score used, not penalised)");
                    } else {
                        experienceScores.add(Math.min(100.0, es.getExperienceMonths() * 100.0 / rs.getMinExperienceMonths()));
                    }
                }

                evidenceScores.add(evidencePoints(es.getValidationStatus()));
                if (es.getValidationStatus() == ValidationStatus.SELF_REPORTED) {
                    c.getDataNotes().add(skill.getName() + " rating is self-reported and not yet validated");
                }
            } else {
                // not owned: look for a related skill - partial coverage credit only, never proficiency
                Optional<EmployeeSkill> related = owned.values().stream()
                        .filter(o -> related(o.getSkill(), skill))
                        .findFirst();
                if (related.isPresent()) {
                    coverageSum += weight * props.getTransferableCredit();
                    c.getTransferableSkills().add(related.get().getSkill().getName() + " is related to " + skill.getName()
                            + " (not proof of equivalence - validate)");
                }
                if (rs.isMandatory()) {
                    mandatoryMet = false;
                    c.getMissingMandatory().add(skill.getName());
                } else {
                    c.getMissingPreferred().add(skill.getName());
                }
                c.getGaps().add(new SkillGap(skill.getName(), GapType.MISSING, rs.isMandatory(),
                        rs.getMinProficiency(), 0, learningAction(skill),
                        "Knowledge assessment and practical assignment"));
            }
        }

        double coverageScore = totalWeight == 0 ? 0 : coverageSum / totalWeight * 100.0;
        double proficiencyScore = totalWeight == 0 ? 0 : proficiencySum / totalWeight * 100.0;
        double experienceScore = experienceScores.isEmpty() ? 100.0 : average(experienceScores);
        double evidenceScore = evidenceScores.isEmpty() ? 0.0 : average(evidenceScores);
        if (!evidenceScores.isEmpty() && emp.getAssessmentScore() != null) {
            evidenceScore = 0.7 * evidenceScore + 0.3 * emp.getAssessmentScore();
        } else if (emp.getAssessmentScore() == null) {
            c.getDataNotes().add("No assessment score recorded (not penalised)");
        }
        double availabilityScore = availabilityScore(emp, eligibility);

        Map<String, Double> scores = c.getCriterionScores();
        scores.put("Skill coverage", r1(coverageScore));
        scores.put("Proficiency match", r1(proficiencyScore));
        scores.put("Relevant experience", r1(experienceScore));
        scores.put("Evidence validation", r1(evidenceScore));
        scores.put("Availability alignment", r1(availabilityScore));

        // Overall = sum(w_i * s_i) / sum(w_i); identical to sum(w_i*s_i/100) when weights total 100
        double weightSum = props.totalWeight();
        double overall = weightSum == 0 ? 0 : (props.getWeightSkillCoverage() * coverageScore
                + props.getWeightProficiency() * proficiencyScore
                + props.getWeightExperience() * experienceScore
                + props.getWeightEvidence() * evidenceScore
                + props.getWeightAvailability() * availabilityScore) / weightSum;
        c.setOverallScore(r1(overall));
        c.setMandatoryMet(mandatoryMet);

        MatchCategory category = categorise(c.getOverallScore());
        if (!mandatoryMet && (category == MatchCategory.STRONG_MATCH || category == MatchCategory.POTENTIAL_MATCH)) {
            category = MatchCategory.DEVELOPMENT_CANDIDATE;
            c.getScoreFactors().add("Category capped: a mandatory requirement is not met, so a high score cannot override it");
        }
        c.setCategory(category);
        c.setCategoryLabel(category.getLabel());

        buildFactors(c, metAtLevel, requiredCount, experienceScore, evidenceScore);
        c.setNextSteps(buildNextSteps(c));
        c.setExplanation(buildExplanation(c, metAtLevel, requiredCount));
        return c;
    }

    private Eligibility checkEligibility(Employee e, ProjectRequirement req) {
        LocalDate join = req.getJoiningDate();
        ResourceStatus status = e.getResourceStatus();

        if (status == ResourceStatus.UNAVAILABLE) {
            return new Eligibility(false, false, "Resource is marked unavailable");
        }
        if (req.isLocationMandatory() && notBlank(req.getLocation())
                && (e.getLocation() == null || !e.getLocation().equalsIgnoreCase(req.getLocation()))) {
            return new Eligibility(false, false, "Location constraint not met: project needs " + req.getLocation()
                    + ", resource is in " + (e.getLocation() == null ? "an unknown location" : e.getLocation()));
        }
        if (status != ResourceStatus.BENCH && e.getAvailableFrom() == null) {
            return new Eligibility(false, false, "Currently " + status.name().toLowerCase().replace('_', ' ')
                    + " with no confirmed availability date");
        }
        if (join != null && e.getAvailableFrom() != null && e.getAvailableFrom().isAfter(join)) {
            return new Eligibility(false, true, "Available from " + e.getAvailableFrom()
                    + ", after the required joining date " + join);
        }
        return new Eligibility(true, false, null);
    }

    private double availabilityScore(Employee e, Eligibility eligibility) {
        if (!eligibility.eligible()) {
            return 0;
        }
        return switch (e.getResourceStatus()) {
            case BENCH -> 100;
            case ALLOCATED -> 90;
            case PARTIALLY_AVAILABLE -> 60;
            default -> 0;
        };
    }

    private double evidencePoints(ValidationStatus status) {
        return switch (status) {
            case ASSESSMENT_VERIFIED -> 100;
            case MANAGER_VALIDATED -> 75;
            default -> 40;
        };
    }

    private MatchCategory categorise(double score) {
        if (score >= props.getStrongThreshold()) return MatchCategory.STRONG_MATCH;
        if (score >= props.getPotentialThreshold()) return MatchCategory.POTENTIAL_MATCH;
        if (score >= props.getDevelopmentThreshold()) return MatchCategory.DEVELOPMENT_CANDIDATE;
        return MatchCategory.LOW_MATCH;
    }

    private String learningAction(Skill skill) {
        if (notBlank(skill.getLearningResource())) {
            return "Complete approved L&K resource: " + skill.getLearningResource();
        }
        return "Complete the approved L&K learning module for " + skill.getName();
    }

    /** Related-skill check (symmetric). Replace/extend with an embedding service when LLM integration is added. */
    private boolean related(Skill a, Skill b) {
        return listed(a.getRelatedSkills(), b.getName()) || listed(b.getRelatedSkills(), a.getName());
    }

    private boolean listed(String csv, String name) {
        if (csv == null || csv.isBlank()) {
            return false;
        }
        return Arrays.stream(csv.split(",")).map(String::trim).anyMatch(s -> s.equalsIgnoreCase(name));
    }

    // ------------------------------------------------------------------ explanation helpers

    private void buildFactors(CandidateMatch c, int met, int required, double experienceScore, double evidenceScore) {
        List<String> f = c.getScoreFactors();
        f.add(0, (met == required ? "+ " : "- ") + "Meets " + met + " of " + required + " required skills at the requested level");
        if (!c.getExceedingSkills().isEmpty()) {
            f.add("+ Exceeds the minimum in: " + String.join(", ", c.getExceedingSkills()));
        }
        if (!c.getBelowLevelSkills().isEmpty()) {
            f.add("- Below required proficiency: " + String.join(", ", c.getBelowLevelSkills()));
        }
        if (!c.getMissingMandatory().isEmpty()) {
            f.add("- Missing mandatory skills: " + String.join(", ", c.getMissingMandatory()));
        }
        if (!c.getMissingPreferred().isEmpty()) {
            f.add("- Missing preferred skills: " + String.join(", ", c.getMissingPreferred()));
        }
        if (experienceScore < 100) {
            f.add("- Relevant experience is below the requested level for some skills");
        }
        if (evidenceScore >= 75) {
            f.add("+ Skills are backed by validated evidence");
        } else if (evidenceScore > 0 && evidenceScore < 60) {
            f.add("- Skill evidence is mostly self-reported");
        }
        f.add(c.isEligible() ? "+ Available for the required period" : "- " + c.getExclusionReason());
    }

    private List<String> buildNextSteps(CandidateMatch c) {
        List<String> steps = new ArrayList<>();
        if (!c.isEligible()) {
            steps.add(c.isFutureOption()
                    ? "Keep as a future-availability option from " + c.getAvailableFrom()
                    : "Not deployable for this requirement: " + c.getExclusionReason());
            return steps;
        }
        List<String> gapNames = c.getGaps().stream().map(SkillGap::getSkillName).toList();
        if (c.isMandatoryMet() && c.getBelowLevelSkills().isEmpty()) {
            steps.add("Proceed to technical screening");
        }
        if (!gapNames.isEmpty()) {
            steps.add("Validate or upskill before final allocation: " + String.join(", ", gapNames));
        }
        if (!c.getTransferableSkills().isEmpty()) {
            steps.add("Run a practical check on related skills - they are not proof of equivalence");
        }
        if (c.getDataNotes().stream().anyMatch(n -> n.contains("self-reported"))) {
            steps.add("Obtain manager validation or an assessment for self-reported skills");
        }
        return steps;
    }

    private String buildExplanation(CandidateMatch c, int met, int required) {
        StringBuilder sb = new StringBuilder();
        sb.append(c.getName()).append(" is a ").append(c.getCategoryLabel()).append(" (")
                .append(String.format("%.1f", c.getOverallScore())).append("/100). Meets ")
                .append(met).append(" of ").append(required).append(" required skills at the requested proficiency.");
        if (!c.getBelowLevelSkills().isEmpty()) {
            sb.append(" Below required level: ").append(String.join(", ", c.getBelowLevelSkills())).append(".");
        }
        if (!c.getMissingMandatory().isEmpty()) {
            sb.append(" Missing mandatory: ").append(String.join(", ", c.getMissingMandatory())).append(".");
        }
        if (!c.getMissingPreferred().isEmpty()) {
            sb.append(" Missing preferred: ").append(String.join(", ", c.getMissingPreferred())).append(".");
        }
        sb.append(c.isEligible() ? " Available within the required period." : " " + c.getExclusionReason() + ".");
        return sb.toString();
    }

    // ------------------------------------------------------------------ persistence helpers

    private List<CandidateMatch> loadCandidates(MatchingRun run) {
        return resultRepository.findByRunId(run.getId()).stream()
                .map(r -> fromJson(r.getDetailJson()))
                .toList();
    }

    private MatchRunResponse buildResponse(MatchingRun run, List<CandidateMatch> all) {
        List<CandidateMatch> eligible = all.stream().filter(CandidateMatch::isEligible)
                .sorted(Comparator.comparing(CandidateMatch::getRank, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
        List<CandidateMatch> future = all.stream().filter(c -> !c.isEligible() && c.isFutureOption())
                .sorted(Comparator.comparing(CandidateMatch::getAvailableFrom, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
        List<CandidateMatch> excluded = all.stream().filter(c -> !c.isEligible() && !c.isFutureOption())
                .sorted(Comparator.comparing(CandidateMatch::getName))
                .toList();
        ProjectRequirement req = run.getRequirement();
        return new MatchRunResponse(run.getId(), req.getId(), req.getProjectCode(), req.getProjectName(),
                run.getRequirementVersion(), run.getRunAt(), run.getRunBy(), readWeights(run.getScoringConfig()),
                eligible, future, excluded);
    }

    private Map<String, Double> readWeights(String json) {
        try {
            return json == null ? Map.of() : objectMapper.readValue(json, new TypeReference<LinkedHashMap<String, Double>>() {
            });
        } catch (JsonProcessingException ex) {
            log.error("Could not read stored scoring config", ex);
            return Map.of();
        }
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Could not serialise matching result", ex);
        }
    }

    private CandidateMatch fromJson(String json) {
        try {
            return objectMapper.readValue(json, CandidateMatch.class);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Stored matching result is corrupted", ex);
        }
    }

    private static double average(List<Double> values) {
        return values.stream().mapToDouble(Double::doubleValue).average().orElse(0);
    }

    private static double r1(double v) {
        return Math.round(v * 10.0) / 10.0;
    }

    private static boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }
}
