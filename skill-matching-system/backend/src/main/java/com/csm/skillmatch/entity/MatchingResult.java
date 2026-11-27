package com.csm.skillmatch.entity;

import com.csm.skillmatch.enums.MatchCategory;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "matching_results")
@Getter
@Setter
@NoArgsConstructor
public class MatchingResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "run_id")
    private MatchingRun run;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employee_id")
    private Employee employee;

    private Integer rankPosition;

    private double overallScore;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private MatchCategory category;

    private boolean eligible;

    /** Full explainable breakdown (criterion scores, strengths, gaps, explanation) serialised as JSON. */
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String detailJson;
}
