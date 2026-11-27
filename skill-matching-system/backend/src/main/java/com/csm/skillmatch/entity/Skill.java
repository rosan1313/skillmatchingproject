package com.csm.skillmatch.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Skill master - shared by employee skills and project-required skills (FRD section 10). */
@Entity
@Table(name = "skills")
@Getter
@Setter
@NoArgsConstructor
public class Skill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String name;

    @Column(length = 100)
    private String category;

    /** Comma separated names of related skills, used for transferable-skill detection. */
    @Column(length = 500)
    private String relatedSkills;

    /** Approved L&K learning resource for this skill (used in learning recommendations). */
    @Column(length = 500)
    private String learningResource;
}
