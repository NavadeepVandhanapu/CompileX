package com.cloudcompile.controller;

import com.cloudcompile.dto.AiExplanationRequest;
import com.cloudcompile.dto.AiExplanationResponse;
import com.cloudcompile.service.ai.AiExplainerService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for AI-powered code explanation.
 *
 * <p>Privacy enforcement happens inside {@link AiExplainerService}:
 * external AI is only used when the user explicitly enables it
 * AND the configured provider supports it.
 *
 * <p>Source code is never sent from the browser to an AI API directly.
 * All outbound requests to Groq originate from this Spring Boot backend.
 */
@RestController
@RequestMapping("/api/v1/ai")
public class AiExplainerController {

    private final AiExplainerService aiExplainerService;

    public AiExplainerController(AiExplainerService aiExplainerService) {
        this.aiExplainerService = aiExplainerService;
    }

    /**
     * POST /api/v1/ai/explain
     *
     * <p>Accepts source code and optional diagnostics; returns a structured
     * explanation. The {@code allowExternalAi} field in the request body
     * is the user's explicit consent to send code to an external LLM.
     * The server enforces this regardless of frontend state.
     */
    @PostMapping("/explain")
    public ResponseEntity<AiExplanationResponse> explain(
            @Valid @RequestBody AiExplanationRequest request) {
        AiExplanationResponse response = aiExplainerService.explain(request).join();
        return ResponseEntity.ok(response);
    }
}
