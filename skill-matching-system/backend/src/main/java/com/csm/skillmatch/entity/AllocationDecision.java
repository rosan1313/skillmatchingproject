package com.csm.skillmatch.entity;

import com.csm.skillmatch.enums.DecisionStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "allocation_decisions")
@Getter
@Setter
@NoArgsConstructor
public class AllocationDecision {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "requirement_id")
    private ProjectRequirement requirement;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employee_id")
    private Employee employee;

    private Long matchingRunId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private DecisionStatus status;

    @Column(length = 1000)
    private String reason;

    @Column(length = 1000)
    private String comments;

    @Column(length = 100)
    private String decidedBy;

    private LocalDateTime decidedAt;

    /** Recorded after allocation (FR-DEC-06). */
    private Boolean deployed;

    /** Recommendation quality feedback 1-5 (FR-DEC-07). */
    private Integer feedbackRating;

    @Column(length = 1000)
    private String feedbackComments;
}
