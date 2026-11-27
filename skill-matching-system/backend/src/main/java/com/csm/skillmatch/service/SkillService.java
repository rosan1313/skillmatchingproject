package com.csm.skillmatch.service;

import com.csm.skillmatch.dto.SkillDto;

import java.util.List;

public interface SkillService {
    SkillDto create(SkillDto request, String user);

    SkillDto update(Long id, SkillDto request, String user);

    SkillDto getById(Long id);

    List<SkillDto> getAll();

    void delete(Long id, String user);
}
