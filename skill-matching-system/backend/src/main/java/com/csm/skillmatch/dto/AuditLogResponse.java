package com.csm.skillmatch.dto;

import java.time.LocalDateTime;

public record AuditLogResponse(
        Long id,
        String performedBy,
        String action,
        String entityType,
        Long entityId,
        String details,
        LocalDateTime timestamp) {
}
