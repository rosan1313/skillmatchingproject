package com.csm.skillmatch.service.impl;

import com.csm.skillmatch.dto.AuditLogResponse;
import com.csm.skillmatch.entity.AuditLog;
import com.csm.skillmatch.repository.AuditLogRepository;
import com.csm.skillmatch.service.AuditService;
import com.csm.skillmatch.util.EntityMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditServiceImpl implements AuditService {

    private final AuditLogRepository auditLogRepository;

    @Override
    @Transactional
    public void record(String user, String action, String entityType, Long entityId, String details) {
        try {
            AuditLog entry = new AuditLog();
            entry.setPerformedBy(user == null || user.isBlank() ? "system" : user);
            entry.setAction(action);
            entry.setEntityType(entityType);
            entry.setEntityId(entityId);
            entry.setDetails(details != null && details.length() > 1000 ? details.substring(0, 1000) : details);
            entry.setTimestamp(LocalDateTime.now());
            auditLogRepository.save(entry);
            log.debug("AUDIT user={} action={} entity={}#{}", entry.getPerformedBy(), action, entityType, entityId);
        } catch (Exception ex) {
            // an audit failure must never break the business operation
            log.error("Failed to write audit log for action {} on {}#{}", action, entityType, entityId, ex);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<AuditLogResponse> latest() {
        return auditLogRepository.findTop100ByOrderByTimestampDescIdDesc().stream().map(EntityMapper::toDto).toList();
    }
}
