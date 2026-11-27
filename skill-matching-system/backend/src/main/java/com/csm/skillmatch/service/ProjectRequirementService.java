package com.csm.skillmatch.service;

import com.csm.skillmatch.dto.RequirementRequest;
import com.csm.skillmatch.dto.RequirementResponse;
import com.csm.skillmatch.enums.RequirementStatus;

import java.util.List;

public interface ProjectRequirementService {
    RequirementResponse create(RequirementRequest request, String user);

    RequirementResponse update(Long id, RequirementRequest request, String user);

    RequirementResponse getById(Long id);

    List<RequirementResponse> getAll(RequirementStatus status);

    RequirementResponse submit(Long id, String user);

    RequirementResponse close(Long id, String user);
}
