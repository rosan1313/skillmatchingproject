package com.csm.skillmatch.dto;

import com.csm.skillmatch.enums.GapType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** One skill gap plus the suggested learning action (FR-GAP-01..04). */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SkillGap {
    private String skillName;
    private GapType gapType;
    private boolean mandatory;
    private int requiredProficiency;
    private int actualProficiency;
    private String recommendedAction;
    private String validation;
}
