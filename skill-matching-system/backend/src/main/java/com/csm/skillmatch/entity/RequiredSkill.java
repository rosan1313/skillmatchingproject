package com.csm.skillmatch.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "required_skills")
@Getter
@Setter
@NoArgsConstructor
public class RequiredSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "requirement_id")
    private ProjectRequirement requirement;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "skill_id")
    private Skill skill;

    private boolean mandatory;

    @Column(nullable = false)
    private int minProficiency = 3;

    private Integer minExperienceMonths;
}
