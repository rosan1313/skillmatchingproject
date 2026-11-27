package com.csm.skillmatch.service.impl;

import com.csm.skillmatch.dto.RequiredSkillRequest;
import com.csm.skillmatch.dto.RequirementRequest;
import com.csm.skillmatch.dto.RequirementResponse;
import com.csm.skillmatch.entity.ProjectRequirement;
import com.csm.skillmatch.entity.RequiredSkill;
import com.csm.skillmatch.entity.Skill;
import com.csm.skillmatch.enums.RequirementStatus;
import com.csm.skillmatch.exception.BadRequestException;
import com.csm.skillmatch.exception.ConflictException;
import com.csm.skillmatch.exception.ResourceNotFoundException;
import com.csm.skillmatch.repository.ProjectRequirementRepository;
import com.csm.skillmatch.repository.SkillRepository;
import com.csm.skillmatch.service.AuditService;
import com.csm.skillmatch.service.ProjectRequirementService;
import com.csm.skillmatch.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProjectRequirementServiceImpl implements ProjectRequirementService {

    private final ProjectRequirementRepository requirementRepository;
    private final SkillRepository skillRepository;
    private final AuditService auditService;

    @Override
    @Transactional
    public RequirementResponse create(RequirementRequest request, String user) {
        String code = request.projectCode().trim();
        log.info("Creating project requirement {}", code);
        if (requirementRepository.existsByProjectCode(code)) {
            throw new ConflictException("Project code '" + code + "' already exists");
        }
        ProjectRequirement req = new ProjectRequirement();
        req.setProjectCode(code);
        req.setStatus(RequirementStatus.DRAFT);
        req.setVersion(1);
        req.setCreatedBy(user);
        req.setCreatedAt(LocalDateTime.now());
        apply(req, request);
        ProjectRequirement saved = requirementRepository.save(req);
        auditService.record(user, "CREATE", "ProjectRequirement", saved.getId(), "Created requirement " + code);
        return EntityMapper.toDto(saved);
    }

    @Override
    @Transactional
    public RequirementResponse update(Long id, RequirementRequest request, String user) {
        log.info("Updating project requirement id={}", id);
        ProjectRequirement req = find(id);
        if (req.getStatus() == RequirementStatus.CLOSED) {
            throw new BadRequestException("A closed requirement cannot be edited");
        }
        String code = request.projectCode().trim();
        if (!code.equalsIgnoreCase(req.getProjectCode()) && requirementRepository.existsByProjectCode(code)) {
            throw new ConflictException("Project code '" + code + "' already exists");
        }
        req.setProjectCode(code);
        req.setVersion(req.getVersion() + 1);
        apply(req, request);
        ProjectRequirement saved = requirementRepository.save(req);
        auditService.record(user, "UPDATE", "ProjectRequirement", id,
                "Updated requirement " + code + " to version " + saved.getVersion());
        return EntityMapper.toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public RequirementResponse getById(Long id) {
        return EntityMapper.toDto(find(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<RequirementResponse> getAll(RequirementStatus status) {
        List<ProjectRequirement> list = status == null
                ? requirementRepository.findAllByOrderByIdDesc()
                : requirementRepository.findByStatusOrderByIdDesc(status);
        return list.stream().map(EntityMapper::toDto).toList();
    }

    @Override
    @Transactional
    public RequirementResponse submit(Long id, String user) {
        ProjectRequirement req = find(id);
        if (req.getStatus() != RequirementStatus.DRAFT) {
            throw new BadRequestException("Only draft requirements can be submitted (current status: " + req.getStatus() + ")");
        }
        req.setStatus(RequirementStatus.SUBMITTED);
        auditService.record(user, "SUBMIT", "ProjectRequirement", id, "Submitted requirement " + req.getProjectCode());
        log.info("Requirement {} submitted by {}", req.getProjectCode(), user);
        return EntityMapper.toDto(requirementRepository.save(req));
    }

    @Override
    @Transactional
    public RequirementResponse close(Long id, String user) {
        ProjectRequirement req = find(id);
        if (req.getStatus() == RequirementStatus.CLOSED) {
            throw new BadRequestException("Requirement is already closed");
        }
        req.setStatus(RequirementStatus.CLOSED);
        auditService.record(user, "CLOSE", "ProjectRequirement", id, "Closed requirement " + req.getProjectCode());
        log.info("Requirement {} closed by {}", req.getProjectCode(), user);
        return EntityMapper.toDto(requirementRepository.save(req));
    }

    private ProjectRequirement find(Long id) {
        return requirementRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Project requirement", id));
    }

    private void apply(ProjectRequirement req, RequirementRequest r) {
        req.setProjectName(r.projectName().trim());
        req.setDescription(r.description());
        req.setBusinessDomain(r.businessDomain());
        req.setLocation(r.location());
        req.setWorkMode(r.workMode());
        req.setDurationMonths(r.durationMonths());
        req.setHeadcount(r.headcount());
        req.setJoiningDate(r.joiningDate());
        req.setPriority(r.priority() == null || r.priority().isBlank() ? "MEDIUM" : r.priority());
        req.setLocationMandatory(Boolean.TRUE.equals(r.locationMandatory()));

        Set<Long> seen = new HashSet<>();
        req.getRequiredSkills().clear();
        for (RequiredSkillRequest sr : r.skills()) {
            if (!seen.add(sr.skillId())) {
                throw new BadRequestException("Skill id " + sr.skillId() + " is listed more than once");
            }
            Skill skill = skillRepository.findById(sr.skillId())
                    .orElseThrow(() -> new ResourceNotFoundException("Skill", sr.skillId()));
            RequiredSkill rs = new RequiredSkill();
            rs.setRequirement(req);
            rs.setSkill(skill);
            rs.setMandatory(Boolean.TRUE.equals(sr.mandatory()));
            rs.setMinProficiency(sr.minProficiency());
            rs.setMinExperienceMonths(sr.minExperienceMonths());
            req.getRequiredSkills().add(rs);
        }
    }
}
