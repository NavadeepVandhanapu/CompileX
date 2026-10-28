package com.cloudcompile.service.ai;

import com.cloudcompile.dto.AiExplanationRequest;
import com.cloudcompile.dto.AiExplanationResponse;

import java.util.concurrent.CompletableFuture;

/**
 * Pluggable provider interface for AI code explanation and complexity analysis.
 * Enables zero-cost offline analysis by default, with optional local Ollama or cloud LLM extensions.
 */
public interface AiExplainerProvider {

    String getProviderName();

    boolean isAvailable();

    CompletableFuture<AiExplanationResponse> explainCode(AiExplanationRequest request);
}
