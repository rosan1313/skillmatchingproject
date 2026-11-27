package com.csm.skillmatch.controller;

import com.csm.skillmatch.dto.*;
import com.csm.skillmatch.enums.ResourceStatus;
import com.csm.skillmatch.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;

    @GetMapping
    public List<EmployeeResponse> getAll(@RequestParam(required = false) ResourceStatus status) {
        return employeeService.getAll(status);
    }

    @GetMapping("/{id}")
    public EmployeeResponse getById(@PathVariable Long id) {
        return employeeService.getById(id);
    }

    @PostMapping
    public ResponseEntity<EmployeeResponse> create(@Valid @RequestBody EmployeeRequest request,
                                                   @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return ResponseEntity.status(HttpStatus.CREATED).body(employeeService.create(request, user));
    }

    @PutMapping("/{id}")
    public EmployeeResponse update(@PathVariable Long id, @Valid @RequestBody EmployeeRequest request,
                                   @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return employeeService.update(id, request, user);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                       @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        employeeService.delete(id, user);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/skills")
    public EmployeeResponse addOrUpdateSkill(@PathVariable Long id, @Valid @RequestBody EmployeeSkillRequest request,
                                             @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return employeeService.addOrUpdateSkill(id, request, user);
    }

    @DeleteMapping("/{id}/skills/{skillId}")
    public EmployeeResponse removeSkill(@PathVariable Long id, @PathVariable Long skillId,
                                        @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return employeeService.removeSkill(id, skillId, user);
    }

    @PatchMapping("/{id}/skills/{skillId}/validation")
    public EmployeeResponse validateSkill(@PathVariable Long id, @PathVariable Long skillId,
                                          @Valid @RequestBody SkillValidationRequest request,
                                          @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return employeeService.validateSkill(id, skillId, request, user);
    }
}
