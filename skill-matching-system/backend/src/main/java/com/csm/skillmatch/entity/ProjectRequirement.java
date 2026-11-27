package com.csm.skillmatch.entity;

import com.csm.skillmatch.enums.RequirementStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "project_requirements")
@Getter
@Setter
@NoArgsConstructor
public class ProjectRequirement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String projectCode;

    @Column(nullable = false, length = 150)
    private String projectName;

    @Column(length = 1000)
    private String description;

    @Column(length = 100)
    private String businessDomain;

    @Column(length = 100)
    private String location;

    @Column(length = 50)
    private String workMode;

    private Integer durationMonths;

    @Column(nullable = false)
    private int headcount = 1;

    private LocalDate joiningDate;

    @Column(length = 20)
    private String priority = "MEDIUM";

    /** When true, location is a hard constraint (FRD FR-AVL-06) rather than a preference. */
    private boolean locationMandatory;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RequirementStatus status = RequirementStatus.DRAFT;

    /** Incremented on every edit; each matching run records the version it used (FR-PRJ-10). */
    @Column(nullable = false)
    private int version = 1;

    @Column(length = 100)
    private String createdBy;

    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "requirement", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RequiredSkill> requiredSkills = new ArrayList<>();
}
