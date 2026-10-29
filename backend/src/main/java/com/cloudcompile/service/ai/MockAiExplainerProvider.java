package com.cloudcompile.service.ai;

import com.cloudcompile.dto.AiExplanationRequest;
import com.cloudcompile.dto.AiExplanationResponse;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;

@Component("mockAiExplainerProvider")
public class MockAiExplainerProvider implements AiExplainerProvider {

    @Override
    public String getProviderName() {
        return "Deterministic Pattern Analyzer (Offline / Free)";
    }

    @Override
    public boolean isAvailable() {
        return true;
    }

    @Override
    public CompletableFuture<AiExplanationResponse> explainCode(AiExplanationRequest request) {
        String code = request.sourceCode().toLowerCase();
        List<String> steps = new ArrayList<>();
        List<String> fixes = new ArrayList<>();
        String timeComplexity = "O(1)";
        String spaceComplexity = "O(1)";

        // Basic AST heuristic detection
        if (code.contains("for") || code.contains("while")) {
            long loopCount = code.lines()
                    .filter(line -> line.trim().startsWith("for") || line.trim().startsWith("while"))
                    .count();

            if (loopCount >= 2) {
                timeComplexity = "O(n^2)";
                steps.add("Detected nested iteration loops iterating through collections or indices.");
            } else {
                timeComplexity = "O(n)";
                steps.add("Detected linear single-pass iteration through inputs.");
            }
        }

        if (code.contains("binarysearch") || (code.contains("low") && code.contains("high") && code.contains("mid"))) {
            timeComplexity = "O(log n)";
            steps.add("Identified divide-and-conquer logarithmic reduction pattern.");
        }

        if (code.contains("hashmap") || code.contains("dict") || code.contains("set") || code.contains("vector")) {
            spaceComplexity = "O(n)";
            steps.add("Dynamic auxiliary memory allocation detected via container structures.");
        }

        if (request.errorMessage() != null && !request.errorMessage().isBlank()) {
            fixes.add("Review diagnostic error: '" + request.errorMessage() + "'");
            if (request.errorMessage().contains("expected")) {
                fixes.add("Verify closing braces, quotes, or missing semicolons near indicated line.");
            }
        }

        String summary = "Code analyzed in " + request.language() + " using local offline pattern heuristics. No external network data egress occurred.";

        AiExplanationResponse response = new AiExplanationResponse(
                summary,
                steps,
                fixes,
                timeComplexity,
                spaceComplexity,
                getProviderName(),
                true
        );

        return CompletableFuture.completedFuture(response);
    }
}
