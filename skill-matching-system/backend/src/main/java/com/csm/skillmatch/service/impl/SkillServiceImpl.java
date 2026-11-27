package com.csm.skillmatch.service.impl;

import com.csm.skillmatch.dto.SkillDto;
import com.csm.skillmatch.entity.Skill;
import com.csm.skillmatch.exception.BadRequestException;
import com.csm.skillmatch.exception.ConflictException;
import com.csm.skillmatch.exception.ResourceNotFoundException;
import com.csm.skillmatch.repository.EmployeeSkillRepository;
import com.csm.skillmatch.repository.RequiredSkillRepository;
import com.csm.skillmatch.repository.SkillRepository;
import com.csm.skillmatch.service.AuditService;
import com.csm.skillmatch.service.SkillService;
import com.csm.skillmatch.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SkillServiceImpl implements SkillService {

    private final SkillRepository skillRepository;
    private final EmployeeSkillRepository employeeSkillRepository;
    private final RequiredSkillRepository requiredSkillRepository;
    private final AuditService auditService;

    @Override
    @Transactional
    public SkillDto create(SkillDto request, String user) {
        log.info("Creating skill '{}'", request.name());
        String name = request.name().trim();
        if (skillRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Skill '" + name + "' already exists");
        }
        Skill skill = new Skill();
        apply(skill, request);
        Skill saved = skillRepository.save(skill);
        auditService.record(user, "CREATE", "Skill", saved.getId(), "Created skill " + saved.getName());
        return EntityMapper.toDto(saved);
    }

    @Override
    @Transactional
    public SkillDto update(Long id, SkillDto request, String user) {
        log.info("Updating skill id={}", id);
        Skill skill = find(id);
        String name = request.name().trim();
        skillRepository.findByNameIgnoreCase(name).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ConflictException("Skill '" + name + "' already exists");
            }
        });
        apply(skill, request);
        Skill saved = skillRepository.save(skill);
        auditService.record(user, "UPDATE", "Skill", saved.getId(), "Updated skill " + saved.getName());
        return EntityMapper.toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public SkillDto getById(Long id) {
        return EntityMapper.toDto(find(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SkillDto> getAll() {
        return skillRepository.findAll(Sort.by("name").ascending()).stream().map(EntityMapper::toDto).toList();
    }

    @Override
    @Transactional
    public void delete(Long id, String user) {
        log.info("Deleting skill id={}", id);
        Skill skill = find(id);
        if (employeeSkillRepository.existsBySkillId(id) || requiredSkillRepository.existsBySkillId(id)) {
            throw new BadRequestException("Skill '" + skill.getName()
                    + "' is used by employee profiles or project requirements and cannot be deleted");
        }
        skillRepository.delete(skill);
        auditService.record(user, "DELETE", "Skill", id, "Deleted skill " + skill.getName());
    }

    private Skill find(Long id) {
        return skillRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Skill", id));
    }

    private void apply(Skill skill, SkillDto dto) {
        skill.setName(dto.name().trim());
        skill.setCategory(dto.category());
        skill.setRelatedSkills(dto.relatedSkills());
        skill.setLearningResource(dto.learningResource());
    }
}
