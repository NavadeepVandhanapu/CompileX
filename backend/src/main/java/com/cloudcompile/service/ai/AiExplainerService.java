package com.cloudcompile.service.ai;

import com.cloudcompile.dto.AiExplanationRequest;
import com.cloudcompile.dto.AiExplanationResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.CompletableFuture;

/**
 * Routes explanation requests to the correct {@link AiExplainerProvider}
 * based on {@code cloudcompile.ai.provider} configuration and the
 * per-request {@code allowExternalAi} privacy consent flag.
 *
 * <p>Privacy contract (enforced server-side):
 * <ol>
 *   <li>If {@code allowExternalAi == false} in the request, always use the
 *       local heuristic provider regardless of the configured provider.</li>
 *   <li>If the configured provider is {@code groq} but Groq is unavailable
 *       (missing key, network error) the service returns a clear error response
 *       rather than silently falling back and misleading the user.</li>
 * </ol>
 */
@Service
public class AiExplainerService {

    private static final Logger log = LoggerFactory.getLogger(AiExplainerService.class);

    /** Value {@code heuristic} selects the offline deterministic provider. */
    public static final String PROVIDER_HEURISTIC = "heuristic";
    /** Value {@code groq} selects the Groq hosted LLM provider. */
    public static final String PROVIDER_GROQ = "groq";

    private final AiExplainerProvider heuristicProvider;
    private final AiExplainerProvider groqProvider;
    private final String configuredProvider;

    public AiExplainerService(
            @Qualifier("mockAiExplainerProvider") AiExplainerProvider heuristicProvider,
            @Qualifier("groqAiExplainerProvider") AiExplainerProvider groqProvider,
            @Value("${cloudcompile.ai.provider:heuristic}") String configuredProvider) {

        this.heuristicProvider = heuristicProvider;
        this.groqProvider = groqProvider;
        this.configuredProvider = configuredProvider.toLowerCase();

        log.info("AI Explainer Service initialized. Configured provider: '{}'", this.configuredProvider);
    }

    /**
     * Selects the appropriate provider and executes the explanation.
     *
     * <p>Privacy rule: Groq (external) is ONLY used when:
     * <ul>
     *   <li>The configured provider is "groq", AND</li>
     *   <li>The request explicitly sets {@code allowExternalAi = true}</li>
     * </ul>
     */
    public CompletableFuture<AiExplanationResponse> explain(AiExplanationRequest request) {
        if (PROVIDER_GROQ.equals(configuredProvider)) {
            if (!request.isExternalAiAllowed()) {
                log.debug("Groq configured but user has not consented to external AI. Using heuristic provider.");
                return heuristicProvider.explainCode(request);
            }
            if (!groqProvider.isAvailable()) {
                log.warn("Groq selected but provider is unavailable (missing API key). Returning config error.");
                return CompletableFuture.completedFuture(groqUnavailableError());
            }
            log.debug("Routing to Groq provider (user consented, provider available).");
            return groqProvider.explainCode(request);
        }

        // Default: local heuristic provider (no external network calls)
        log.debug("Using local heuristic provider.");
        return heuristicProvider.explainCode(request);
    }

    /** Returns the name of the currently active provider for health/info reporting. */
    public String activeProviderDescription() {
        if (PROVIDER_GROQ.equals(configuredProvider)) {
            return groqProvider.isAvailable()
                    ? "Groq LLM (configured, key present)"
                    : "Groq LLM (configured, key MISSING — requests will fail)";
        }
        return "Local Heuristic Analyzer (offline, free)";
    }

    private AiExplanationResponse groqUnavailableError() {
        return new AiExplanationResponse(
                "Groq AI provider is configured but the GROQ_API_KEY environment variable is not set. "
                        + "Please configure the key or switch the provider to 'heuristic' in application.properties.",
                List.of(),
                List.of("Set the GROQ_API_KEY environment variable and restart the backend.",
                        "Alternatively, set cloudcompile.ai.provider=heuristic to use the free local analyzer."),
                "N/A",
                "N/A",
                groqProvider.getProviderName(),
                false
        );
    }
}
