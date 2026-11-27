package com.csm.skillmatch.controller;

import com.csm.skillmatch.dto.RequirementRequest;
import com.csm.skillmatch.dto.RequirementResponse;
import com.csm.skillmatch.enums.RequirementStatus;
import com.csm.skillmatch.service.ProjectRequirementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/requirements")
@RequiredArgsConstructor
public class ProjectRequirementController {

    private final ProjectRequirementService requirementService;

    @GetMapping
    public List<RequirementResponse> getAll(@RequestParam(required = false) RequirementStatus status) {
        return requirementService.getAll(status);
    }

    @GetMapping("/{id}")
    public RequirementResponse getById(@PathVariable Long id) {
        return requirementService.getById(id);
    }

    @PostMapping
    public ResponseEntity<RequirementResponse> create(@Valid @RequestBody RequirementRequest request,
                                                      @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return ResponseEntity.status(HttpStatus.CREATED).body(requirementService.create(request, user));
    }

    @PutMapping("/{id}")
    public RequirementResponse update(@PathVariable Long id, @Valid @RequestBody RequirementRequest request,
                                      @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return requirementService.update(id, request, user);
    }

    @PostMapping("/{id}/submit")
    public RequirementResponse submit(@PathVariable Long id,
                                      @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return requirementService.submit(id, user);
    }

    @PostMapping("/{id}/close")
    public RequirementResponse close(@PathVariable Long id,
                                     @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return requirementService.close(id, user);
    }
}
