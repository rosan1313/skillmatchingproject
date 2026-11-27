package com.csm.skillmatch.entity;

import com.csm.skillmatch.enums.SkillTier;
import com.csm.skillmatch.enums.ValidationStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "employee_skills",
        uniqueConstraints = @UniqueConstraint(columnNames = {"employee_id", "skill_id"}))
@Getter
@Setter
@NoArgsConstructor
public class EmployeeSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employee_id")
    private Employee employee;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "skill_id")
    private Skill skill;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SkillTier tier = SkillTier.SECONDARY;

    /** Proficiency on the configurable 1-5 scale. */
    @Column(nullable = false)
    private int proficiency;

    private Integer experienceMonths;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ValidationStatus validationStatus = ValidationStatus.SELF_REPORTED;

    @Column(length = 1000)
    private String evidence;

    @Column(length = 100)
    private String source;

    private LocalDate lastUpdated;
}
