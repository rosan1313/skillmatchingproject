package com.csm.skillmatch.enums;

public enum MatchCategory {
    STRONG_MATCH("Strong Match"),
    POTENTIAL_MATCH("Potential Match"),
    DEVELOPMENT_CANDIDATE("Development Candidate"),
    LOW_MATCH("Low Match");

    private final String label;

    MatchCategory(String label) { this.label = label; }

    public String getLabel() { return label; }
}
