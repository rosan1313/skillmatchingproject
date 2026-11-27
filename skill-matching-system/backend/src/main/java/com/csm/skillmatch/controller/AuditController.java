package com.csm.skillmatch.controller;

import com.csm.skillmatch.dto.AuditLogResponse;
import com.csm.skillmatch.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
public class AuditController {

    private final AuditService auditService;

    @GetMapping
    public List<AuditLogResponse> latest() {
        return auditService.latest();
    }
}
