package com.csm.skillmatch.service;

import com.csm.skillmatch.dto.AuditLogResponse;

import java.util.List;

public interface AuditService {
    void record(String user, String action, String entityType, Long entityId, String details);

    List<AuditLogResponse> latest();
}
