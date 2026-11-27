package com.csm.skillmatch.util;

import com.csm.skillmatch.dto.*;
import com.csm.skillmatch.entity.*;

import java.util.Comparator;
import java.util.List;

/** Manual entity -> DTO mapping (keeps entities out of the API layer). */
public final class EntityMapper {

    private EntityMapper() {
    }

    public static SkillDto toDto(Skill s) {
        return new SkillDto(s.getId(), s.getName(), s.getCategory(), s.getRelatedSkills(), s.getLearningResource());
    }

    public static EmployeeSkillResponse toDto(EmployeeSkill es) {
        return new EmployeeSkillResponse(es.getId(), es.getSkill().getId(), es.getSkill().getName(), es.getTier(),
                es.getProficiency(), es.getExperienceMonths(), es.getValidationStatus(), es.getEvidence(),
                es.getSource(), es.getLastUpdated());
    }

    public static EmployeeResponse toDto(Employee e) {
        List<EmployeeSkillResponse> skills = e.getSkills().stream()
                .sorted(Comparator.comparing(EmployeeSkill::getTier).thenComparing(s -> s.getSkill().getName()))
                .map(EntityMapper::toDto)
                .toList();
        return new EmployeeResponse(e.getId(), e.getEmployeeCode(), e.getName(), e.getDesignation(), e.getDepartment(),
                e.getLocation(), e.getResourceStatus(), e.getAvailableFrom(), e.getAssessmentScore(),
                e.getCertifications(), e.getProjectExperience(), skills);
    }

    public static RequiredSkillResponse toDto(RequiredSkill rs) {
        return new RequiredSkillResponse(rs.getId(), rs.getSkill().getId(), rs.getSkill().getName(), rs.isMandatory(),
                rs.getMinProficiency(), rs.getMinExperienceMonths());
    }

    public static RequirementResponse toDto(ProjectRequirement r) {
        List<RequiredSkillResponse> skills = r.getRequiredSkills().stream()
                .sorted(Comparator.comparing(RequiredSkill::isMandatory).reversed()
                        .thenComparing(rs -> rs.getSkill().getName()))
                .map(EntityMapper::toDto)
                .toList();
        return new RequirementResponse(r.getId(), r.getProjectCode(), r.getProjectName(), r.getDescription(),
                r.getBusinessDomain(), r.getLocation(), r.getWorkMode(), r.getDurationMonths(), r.getHeadcount(),
                r.getJoiningDate(), r.getPriority(), r.isLocationMandatory(), r.getStatus(), r.getVersion(),
                r.getCreatedBy(), r.getCreatedAt(), skills);
    }

    public static DecisionResponse toDto(AllocationDecision d) {
        return new DecisionResponse(d.getId(), d.getRequirement().getId(), d.getRequirement().getProjectCode(),
                d.getRequirement().getProjectName(), d.getEmployee().getId(), d.getEmployee().getEmployeeCode(),
                d.getEmployee().getName(), d.getMatchingRunId(), d.getStatus(), d.getReason(), d.getComments(),
                d.getDecidedBy(), d.getDecidedAt(), d.getDeployed(), d.getFeedbackRating(), d.getFeedbackComments());
    }

    public static AuditLogResponse toDto(AuditLog a) {
        return new AuditLogResponse(a.getId(), a.getPerformedBy(), a.getAction(), a.getEntityType(), a.getEntityId(),
                a.getDetails(), a.getTimestamp());
    }
}
