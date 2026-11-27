
package com.csm.skillmatch.service;

import com.csm.skillmatch.dto.CandidateMatch;
import com.google.genai.Client;
import com.google.genai.types.GenerateContentResponse;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class GeminiMatchingService {

    private final Client client;
    private final String model;

    public GeminiMatchingService(
            @Value("${gemini.api.key:}") String apiKey,
            @Value("${gemini.model:gemini-2.5-flash}") String model) {

        this.model = model;

        // Gemini is optional. The application can start without an API key.
        if (apiKey == null || apiKey.isBlank()) {
            this.client = null;
            log.warn(
                "Gemini API key is missing. Using Java-generated explanations."
            );
        } else {
            this.client = Client.builder()
                    .apiKey(apiKey.trim())
                    .build();

            log.info("Gemini matching explanation service initialized.");
        }
    }

    /**
     * Generates an additional explanation without changing
     * the Java matching score, rank, category, or eligibility.
     */
    public String explain(CandidateMatch candidate) {

        // Preserve the existing Java explanation if Gemini is unavailable.
        if (client == null) {
            return candidate.getExplanation();
        }

        String prompt = """
                You are an assistant for employee skill matching.

                Explain the following matching result in clear,
                professional language.

                Employee: %s
                Category: %s
                Overall score: %s out of 100
                Matching skills: %s
                Below-level skills: %s
                Missing mandatory skills: %s
                Missing preferred skills: %s
                Eligible: %s
                Exclusion reason: %s

                Rules:
                1. Explain the employee's strengths and skill gaps.
                2. Suggest practical next steps.
                3. Do not invent employee skills or experience.
                4. Do not change the score, ranking, or eligibility.
                5. Keep the explanation concise and professional.
                """.formatted(
                    candidate.getName(),
                    candidate.getCategoryLabel(),
                    candidate.getOverallScore(),
                    candidate.getMatchingSkills(),
                    candidate.getBelowLevelSkills(),
                    candidate.getMissingMandatory(),
                    candidate.getMissingPreferred(),
                    candidate.isEligible(),
                    candidate.getExclusionReason() == null
                            ? "None"
                            : candidate.getExclusionReason()
                );

        try {
            GenerateContentResponse response =
                    client.models.generateContent(
                            model,
                            prompt,
                            null
                    );

            String explanation = response.text();

            if (explanation != null && !explanation.isBlank()) {
                return explanation.trim();
            }

            log.warn("Gemini returned an empty explanation.");
        } catch (Exception ex) {
            // Do not fail the entire matching run if Gemini has a problem.
            log.warn(
                "Gemini explanation failed. Using Java explanation instead: {}",
                ex.getMessage()
            );
        }

        return candidate.getExplanation();
    }
}
