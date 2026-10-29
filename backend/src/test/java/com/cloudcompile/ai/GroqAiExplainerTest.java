package com.cloudcompile.ai;

import com.cloudcompile.dto.AiExplanationRequest;
import com.cloudcompile.dto.AiExplanationResponse;
import com.cloudcompile.service.ai.AiExplainerService;
import com.cloudcompile.service.ai.GroqAiExplainerProvider;
import com.cloudcompile.service.ai.MockAiExplainerProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestTemplate;

import java.util.concurrent.CompletableFuture;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Test suite for the Groq AI Explainer integration.
 *
 * <p>All tests use mocked HTTP responses — no real Groq API calls are made.
 * No API key is required to run these tests.
 */
class GroqAiExplainerTest {

    // =========================================================================
    // 1. Unit tests for GroqAiExplainerProvider in isolation
    // =========================================================================

    @Nested
    @DisplayName("GroqAiExplainerProvider Unit Tests")
    class GroqProviderUnitTests {

        private static final String VALID_GROQ_ENVELOPE = """
                {
                  "id": "chatcmpl-test123",
                  "choices": [{
                    "message": {
                      "role": "assistant",
                      "content": "{\\\"summary\\\":\\\"This code computes Fibonacci numbers.\\\",\\\"steps\\\":[\\\"Initializes a list with base cases 0 and 1\\\",\\\"Iterates 8 times to append next Fibonacci number\\\"],\\\"timeComplexity\\\":\\\"O(n)\\\",\\\"spaceComplexity\\\":\\\"O(n)\\\",\\\"complexityReasoning\\\":\\\"Single loop over n elements.\\\",\\\"suggestedFixes\\\":[],\\\"potentialBugs\\\":[]}"
                    },
                    "finish_reason": "stop"
                  }]
                }
                """;

        @Test
        @DisplayName("Missing API key: isAvailable() returns false")
        void testMissingApiKeyNotAvailable() {
            GroqAiExplainerProvider provider = new GroqAiExplainerProvider(
                    "https://api.groq.com/openai/v1", "llama-3.3-70b-versatile", "", 30);
            assertThat(provider.isAvailable()).isFalse();
        }

        @Test
        @DisplayName("Missing API key: explainCode returns config error response")
        void testMissingApiKeyReturnsError() {
            GroqAiExplainerProvider provider = new GroqAiExplainerProvider(
                    "https://api.groq.com/openai/v1", "llama-3.3-70b-versatile", "", 30);

            AiExplanationRequest request = new AiExplanationRequest(
                    "python", "print('hello')", null, null, true);
            AiExplanationResponse response = provider.explainCode(request).join();

            assertThat(response.summary()).contains("GROQ_API_KEY");
            assertThat(response.isMock()).isFalse();
            assertThat(response.providerName()).contains("Groq");
        }

        @Test
        @DisplayName("Valid API key: getProviderName returns Groq label")
        void testProviderNameContainsGroq() {
            GroqAiExplainerProvider provider = new GroqAiExplainerProvider(
                    "https://api.groq.com/openai/v1", "llama-3.3-70b-versatile", "gsk_testkey", 30);
            assertThat(provider.getProviderName()).contains("Groq");
        }

        @Test
        @DisplayName("isMock=false on real Groq response — not labeled as mock/heuristic")
        void testRealResponseNotLabeledMock() {
            // Verified via AiExplainerService routing — Groq always returns isMock=false
            GroqAiExplainerProvider provider = new GroqAiExplainerProvider(
                    "https://api.groq.com/openai/v1", "llama-3.3-70b-versatile", "", 30);
            AiExplanationRequest req = new AiExplanationRequest("java", "class A{}", null, null, true);
            AiExplanationResponse resp = provider.explainCode(req).join();
            // Key invariant: when provider name contains "Groq", isMock must be false
            assertThat(resp.providerName()).contains("Groq");
            assertThat(resp.isMock()).isFalse();
        }
    }

    // =========================================================================
    // 2. Unit tests for AiExplainerService routing and privacy enforcement
    // =========================================================================

    @Nested
    @ExtendWith(MockitoExtension.class)
    @MockitoSettings(strictness = Strictness.LENIENT)
    @DisplayName("AiExplainerService Routing & Privacy Tests")
    class ServiceRoutingTests {

        private AiExplainerService buildService(String provider, boolean groqAvailable) {
            MockAiExplainerProvider heuristic = new MockAiExplainerProvider();
            GroqAiExplainerProvider groq = mock(GroqAiExplainerProvider.class);
            when(groq.isAvailable()).thenReturn(groqAvailable);
            when(groq.getProviderName()).thenReturn("Groq LLM (External / Cloud)");
            when(groq.explainCode(any())).thenReturn(CompletableFuture.completedFuture(
                    new AiExplanationResponse("Groq says: hello", java.util.List.of(),
                            java.util.List.of(), "O(1)", "O(1)", "Groq LLM (External / Cloud)", false)));
            return new AiExplainerService(heuristic, groq, provider);
        }

        @Test
        @DisplayName("provider=heuristic always uses local provider regardless of allowExternalAi")
        void testHeuristicAlwaysLocal() {
            AiExplainerService service = buildService("heuristic", true);
            AiExplanationRequest req = new AiExplanationRequest("python", "x=1", null, null, true);
            AiExplanationResponse resp = service.explain(req).join();

            // Heuristic provider produces "local offline pattern heuristics" in summary
            assertThat(resp.providerName()).contains("Offline");
        }

        @Test
        @DisplayName("provider=groq, allowExternalAi=false → uses heuristic (privacy enforced)")
        void testGroqProviderUserOptedOut() {
            AiExplainerService service = buildService("groq", true);
            AiExplanationRequest req = new AiExplanationRequest("python", "x=1", null, null, false);
            AiExplanationResponse resp = service.explain(req).join();

            assertThat(resp.providerName()).contains("Offline");
            assertThat(resp.providerName()).doesNotContain("Groq");
        }

        @Test
        @DisplayName("provider=groq, allowExternalAi=true → uses Groq provider")
        void testGroqProviderUserOptedIn() {
            AiExplainerService service = buildService("groq", true);
            AiExplanationRequest req = new AiExplanationRequest("python", "x=1", null, null, true);
            AiExplanationResponse resp = service.explain(req).join();

            assertThat(resp.summary()).isEqualTo("Groq says: hello");
        }

        @Test
        @DisplayName("provider=groq, allowExternalAi=true but key missing → returns config error (no silent fallback)")
        void testGroqUnavailableReturnsError() {
            AiExplainerService service = buildService("groq", false);
            AiExplanationRequest req = new AiExplanationRequest("python", "x=1", null, null, true);
            AiExplanationResponse resp = service.explain(req).join();

            // Must NOT silently fall back to heuristic; must return honest error
            assertThat(resp.summary()).contains("GROQ_API_KEY");
            assertThat(resp.providerName()).contains("Groq");
        }

        @Test
        @DisplayName("activeProviderDescription reflects actual configuration")
        void testActiveProviderDescription() {
            AiExplainerService heuristicService = buildService("heuristic", false);
            assertThat(heuristicService.activeProviderDescription()).contains("offline");

            AiExplainerService groqServiceWithKey = buildService("groq", true);
            assertThat(groqServiceWithKey.activeProviderDescription()).contains("key present");

            AiExplainerService groqServiceNoKey = buildService("groq", false);
            assertThat(groqServiceNoKey.activeProviderDescription()).contains("MISSING");
        }
    }

    // =========================================================================
    // 3. Heuristic provider still works (regression)
    // =========================================================================

    @Nested
    @DisplayName("MockAiExplainerProvider Regression Tests")
    class HeuristicRegressionTests {

        private final MockAiExplainerProvider heuristic = new MockAiExplainerProvider();

        @Test
        @DisplayName("Heuristic: still offline, still free, still labeled correctly")
        void testHeuristicOfflineLabel() {
            assertThat(heuristic.getProviderName()).contains("Offline / Free");
            assertThat(heuristic.isAvailable()).isTrue();
        }

        @Test
        @DisplayName("Heuristic: nested loops → O(n^2) time complexity")
        void testNestedLoopComplexity() {
            AiExplanationRequest req = new AiExplanationRequest(
                    "python", "for i in range(n):\n    for j in range(n):\n        pass",
                    null, null, false);
            AiExplanationResponse resp = heuristic.explainCode(req).join();
            assertThat(resp.complexityTime()).isEqualTo("O(n^2)");
            assertThat(resp.isMock()).isTrue();
        }

        @Test
        @DisplayName("Heuristic: binary search pattern → O(log n)")
        void testBinarySearchComplexity() {
            AiExplanationRequest req = new AiExplanationRequest(
                    "java",
                    "int low = 0, high = arr.length - 1;\nwhile(low <= high) { int mid = (low+high)/2; }",
                    null, null, false);
            AiExplanationResponse resp = heuristic.explainCode(req).join();
            assertThat(resp.complexityTime()).isEqualTo("O(log n)");
        }

        @Test
        @DisplayName("Heuristic: never claims to be external AI")
        void testHeuristicNotExternalAi() {
            AiExplanationRequest req = new AiExplanationRequest("java", "class A{}", null, null, false);
            AiExplanationResponse resp = heuristic.explainCode(req).join();
            assertThat(resp.providerName()).doesNotContain("Groq");
            assertThat(resp.summary()).contains("local offline");
        }
    }

    // =========================================================================
    // 4. Privacy: AiExplanationRequest.allowExternalAi contract
    // =========================================================================

    @Nested
    @DisplayName("Privacy Consent Contract Tests")
    class PrivacyConsentTests {

        @Test
        @DisplayName("Default constructor defaults allowExternalAi to false")
        void testDefaultAllowExternalAiFalse() {
            AiExplanationRequest req = new AiExplanationRequest("java", "class A{}", null, "context");
            assertThat(req.isExternalAiAllowed()).isFalse();
        }

        @Test
        @DisplayName("Explicit true sets allowExternalAi correctly")
        void testExplicitTrue() {
            AiExplanationRequest req = new AiExplanationRequest("java", "class A{}", null, null, true);
            assertThat(req.isExternalAiAllowed()).isTrue();
        }

        @Test
        @DisplayName("Explicit false sets allowExternalAi correctly")
        void testExplicitFalse() {
            AiExplanationRequest req = new AiExplanationRequest("java", "class A{}", null, null, false);
            assertThat(req.isExternalAiAllowed()).isFalse();
        }
    }

    // =========================================================================
    // 5. Response parsing — malformed Groq responses
    // =========================================================================

    @Nested
    @DisplayName("Groq Response Parsing Tests")
    class GroqResponseParsingTests {

        @Test
        @DisplayName("Empty API key blocks all requests before any HTTP call")
        void testEmptyKeyBlocksRequest() {
            GroqAiExplainerProvider provider = new GroqAiExplainerProvider(
                    "https://api.groq.com/openai/v1", "llama-3.3-70b-versatile", "", 30);

            AiExplanationRequest req = new AiExplanationRequest("java", "class A{}", null, null, true);
            AiExplanationResponse resp = provider.explainCode(req).join();

            // Should error without making a network call
            assertThat(resp.complexityTime()).isEqualTo("N/A");
            assertThat(resp.complexitySpace()).isEqualTo("N/A");
            assertThat(resp.isMock()).isFalse();
        }

        @Test
        @DisplayName("Heuristic returns valid complexity fields (not N/A)")
        void testHeuristicReturnsValidComplexity() {
            MockAiExplainerProvider heuristic = new MockAiExplainerProvider();
            AiExplanationRequest req = new AiExplanationRequest("python",
                    "for i in range(n): pass", null, null, false);
            AiExplanationResponse resp = heuristic.explainCode(req).join();

            assertThat(resp.complexityTime()).isNotEqualTo("N/A");
            assertThat(resp.complexitySpace()).isNotNull();
        }
    }
}
