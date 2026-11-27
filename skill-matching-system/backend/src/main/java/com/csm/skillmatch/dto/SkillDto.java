package com.csm.skillmatch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SkillDto(
        Long id,
        @NotBlank(message = "Skill name is required") @Size(max = 100) String name,
        @Size(max = 100) String category,
        @Size(max = 500) String relatedSkills,
        @Size(max = 500) String learningResource) {
}
