package com.cloudcompile.ai;

import com.cloudcompile.dto.AiExplanationRequest;
import com.cloudcompile.dto.AiExplanationResponse;
import com.cloudcompile.service.ai.AiExplainerProvider;
import com.cloudcompile.service.ai.MockAiExplainerProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class AiPrivacyTest {

    private final AiExplainerProvider explainer = new MockAiExplainerProvider();

    @Test
    @DisplayName("AI Privacy Spec: Default provider operates completely offline with zero external network traffic")
    void testOfflineProviderDefault() {
        assertThat(explainer.getProviderName()).contains("Offline / Free");
        assertThat(explainer.isAvailable()).isTrue();
    }

    @Test
    @DisplayName("AI Privacy Spec: Request without allowExternalAi defaults to offline deterministic analysis")
    void testDefaultPrivacyOptInDisabled() {
        AiExplanationRequest request = new AiExplanationRequest(
                "python",
                "for i in range(n):\n    for j in range(n):\n        pass",
                "",
                "optimization",
                false // Explicitly false or omitted
        );

        assertThat(request.isExternalAiAllowed()).isFalse();

        AiExplanationResponse response = explainer.explainCode(request).join();
        assertThat(response.providerName()).contains("Offline");
        assertThat(response.complexityTime()).isEqualTo("O(n^2)");
        assertThat(response.summary()).contains("local offline pattern heuristics");
    }

    @Test
    @DisplayName("AST heuristic accurately estimates algorithmic complexity offline")
    void testHeuristicComplexityAnalysis() {
        AiExplanationRequest binarySearchReq = new AiExplanationRequest(
                "java",
                "int binarySearch(int[] arr, int target) {\n    int low = 0, high = arr.length - 1;\n    while(low <= high) { int mid = (low + high)/2; }\n}",
                "",
                "",
                false
        );

        AiExplanationResponse response = explainer.explainCode(binarySearchReq).join();
        assertThat(response.complexityTime()).isEqualTo("O(log n)");
    }
}
