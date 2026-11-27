package com.csm.skillmatch.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** One execution of the matching engine; keeps the requirement version and scoring configuration used. */
@Entity
@Table(name = "matching_runs")
@Getter
@Setter
@NoArgsConstructor
public class MatchingRun {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "requirement_id")
    private ProjectRequirement requirement;

    private int requirementVersion;

    private LocalDateTime runAt;

    @Column(length = 100)
    private String runBy;

    @Column(length = 1000)
    private String scoringConfig;
}
