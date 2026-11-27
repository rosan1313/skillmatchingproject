package com.csm.skillmatch.controller;

import com.csm.skillmatch.dto.SkillDto;
import com.csm.skillmatch.service.SkillService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/skills")
@RequiredArgsConstructor
public class SkillController {

    private final SkillService skillService;

    @GetMapping
    public List<SkillDto> getAll() {
        return skillService.getAll();
    }

    @GetMapping("/{id}")
    public SkillDto getById(@PathVariable Long id) {
        return skillService.getById(id);
    }

    @PostMapping
    public ResponseEntity<SkillDto> create(@Valid @RequestBody SkillDto request,
                                           @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return ResponseEntity.status(HttpStatus.CREATED).body(skillService.create(request, user));
    }

    @PutMapping("/{id}")
    public SkillDto update(@PathVariable Long id, @Valid @RequestBody SkillDto request,
                           @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        return skillService.update(id, request, user);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                       @RequestHeader(value = "X-User", defaultValue = "system") String user) {
        skillService.delete(id, user);
        return ResponseEntity.noContent().build();
    }
}
