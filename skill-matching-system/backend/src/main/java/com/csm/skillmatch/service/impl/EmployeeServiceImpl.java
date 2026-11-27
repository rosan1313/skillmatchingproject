package com.csm.skillmatch.service.impl;

import com.csm.skillmatch.dto.*;
import com.csm.skillmatch.entity.Employee;
import com.csm.skillmatch.entity.EmployeeSkill;
import com.csm.skillmatch.entity.Skill;
import com.csm.skillmatch.enums.ResourceStatus;
import com.csm.skillmatch.enums.ValidationStatus;
import com.csm.skillmatch.exception.ConflictException;
import com.csm.skillmatch.exception.ResourceNotFoundException;
import com.csm.skillmatch.repository.EmployeeRepository;
import com.csm.skillmatch.repository.SkillRepository;
import com.csm.skillmatch.service.AuditService;
import com.csm.skillmatch.service.EmployeeService;
import com.csm.skillmatch.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final SkillRepository skillRepository;
    private final AuditService auditService;

    @Override
    @Transactional
    public EmployeeResponse create(EmployeeRequest request, String user) {
        String code = request.employeeCode().trim();
        log.info("Creating employee {}", code);
        if (employeeRepository.existsByEmployeeCode(code)) {
            throw new ConflictException("Employee code '" + code + "' already exists");
        }
        Employee employee = new Employee();
        apply(employee, request);
        employee.setEmployeeCode(code);
        Employee saved = employeeRepository.save(employee);
        auditService.record(user, "CREATE", "Employee", saved.getId(), "Created employee " + code);
        return EntityMapper.toDto(saved);
    }

    @Override
    @Transactional
    public EmployeeResponse update(Long id, EmployeeRequest request, String user) {
        log.info("Updating employee id={}", id);
        Employee employee = find(id);
        String code = request.employeeCode().trim();
        employeeRepository.findByEmployeeCode(code).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ConflictException("Employee code '" + code + "' already exists");
            }
        });
        apply(employee, request);
        employee.setEmployeeCode(code);
        Employee saved = employeeRepository.save(employee);
        auditService.record(user, "UPDATE", "Employee", saved.getId(), "Updated employee " + code);
        return EntityMapper.toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public EmployeeResponse getById(Long id) {
        return EntityMapper.toDto(find(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeResponse> getAll(ResourceStatus status) {
        List<Employee> employees = status == null ? employeeRepository.findAll() : employeeRepository.findByResourceStatus(status);
        return employees.stream()
                .sorted(Comparator.comparing(Employee::getEmployeeCode))
                .map(EntityMapper::toDto)
                .toList();
    }

    @Override
    @Transactional
    public void delete(Long id, String user) {
        log.info("Deleting employee id={}", id);
        Employee employee = find(id);
        employeeRepository.delete(employee);
        auditService.record(user, "DELETE", "Employee", id, "Deleted employee " + employee.getEmployeeCode());
    }

    @Override
    @Transactional
    public EmployeeResponse addOrUpdateSkill(Long employeeId, EmployeeSkillRequest request, String user) {
        Employee employee = find(employeeId);
        Skill skill = skillRepository.findById(request.skillId())
                .orElseThrow(() -> new ResourceNotFoundException("Skill", request.skillId()));

        EmployeeSkill entry = employee.getSkills().stream()
                .filter(s -> s.getSkill().getId().equals(skill.getId()))
                .findFirst()
                .orElseGet(() -> {
                    EmployeeSkill created = new EmployeeSkill();
                    created.setEmployee(employee);
                    created.setSkill(skill);
                    employee.getSkills().add(created);
                    return created;
                });

        entry.setTier(request.tier());
        entry.setProficiency(request.proficiency());
        entry.setExperienceMonths(request.experienceMonths());
        entry.setValidationStatus(request.validationStatus() == null ? ValidationStatus.SELF_REPORTED : request.validationStatus());
        entry.setEvidence(request.evidence());
        entry.setSource(request.source() == null || request.source().isBlank() ? "Manual entry" : request.source());
        entry.setLastUpdated(LocalDate.now());

        Employee saved = employeeRepository.save(employee);
        log.info("Skill {} saved for employee {} (proficiency {})", skill.getName(), employee.getEmployeeCode(), request.proficiency());
        auditService.record(user, "SKILL_SAVE", "Employee", employeeId,
                skill.getName() + " rated " + request.proficiency() + "/5 for " + employee.getEmployeeCode());
        return EntityMapper.toDto(saved);
    }

    @Override
    @Transactional
    public EmployeeResponse removeSkill(Long employeeId, Long skillId, String user) {
        Employee employee = find(employeeId);
        boolean removed = employee.getSkills().removeIf(s -> s.getSkill().getId().equals(skillId));
        if (!removed) {
            throw new ResourceNotFoundException("Employee does not have skill with id: " + skillId);
        }
        Employee saved = employeeRepository.save(employee);
        auditService.record(user, "SKILL_REMOVE", "Employee", employeeId, "Removed skill id " + skillId);
        return EntityMapper.toDto(saved);
    }

    @Override
    @Transactional
    public EmployeeResponse validateSkill(Long employeeId, Long skillId, SkillValidationRequest request, String user) {
        Employee employee = find(employeeId);
        EmployeeSkill entry = employee.getSkills().stream()
                .filter(s -> s.getSkill().getId().equals(skillId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Employee does not have skill with id: " + skillId));
        entry.setValidationStatus(request.status());
        if (request.evidence() != null && !request.evidence().isBlank()) {
            entry.setEvidence(request.evidence());
        }
        entry.setLastUpdated(LocalDate.now());
        Employee saved = employeeRepository.save(employee);
        auditService.record(user, "SKILL_VALIDATE", "Employee", employeeId,
                entry.getSkill().getName() + " marked " + request.status());
        return EntityMapper.toDto(saved);
    }

    private Employee find(Long id) {
        return employeeRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Employee", id));
    }

    private void apply(Employee e, EmployeeRequest r) {
        e.setName(r.name().trim());
        e.setDesignation(r.designation());
        e.setDepartment(r.department());
        e.setLocation(r.location());
        e.setResourceStatus(r.resourceStatus());
        e.setAvailableFrom(r.availableFrom());
        e.setAssessmentScore(r.assessmentScore());
        e.setCertifications(r.certifications());
        e.setProjectExperience(r.projectExperience());
    }
}
