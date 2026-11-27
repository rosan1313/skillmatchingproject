package com.csm.skillmatch.service;

import com.csm.skillmatch.dto.*;
import com.csm.skillmatch.enums.ResourceStatus;

import java.util.List;

public interface EmployeeService {
    EmployeeResponse create(EmployeeRequest request, String user);

    EmployeeResponse update(Long id, EmployeeRequest request, String user);

    EmployeeResponse getById(Long id);

    List<EmployeeResponse> getAll(ResourceStatus status);

    void delete(Long id, String user);

    EmployeeResponse addOrUpdateSkill(Long employeeId, EmployeeSkillRequest request, String user);

    EmployeeResponse removeSkill(Long employeeId, Long skillId, String user);

    EmployeeResponse validateSkill(Long employeeId, Long skillId, SkillValidationRequest request, String user);
}
