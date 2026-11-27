package com.csm.skillmatch.controller;

import com.csm.skillmatch.dto.DashboardSummary;
import com.csm.skillmatch.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public DashboardSummary summary() {
        return dashboardService.getSummary();
    }
}
