package com.cloudcompile.controller;

import com.cloudcompile.dto.AiExplanationRequest;
import com.cloudcompile.dto.AiExplanationResponse;
import com.cloudcompile.service.ai.AiExplainerProvider;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ai")
public class AiExplainerController {

    private final AiExplainerProvider aiExplainerProvider;

    public AiExplainerController(AiExplainerProvider aiExplainerProvider) {
        this.aiExplainerProvider = aiExplainerProvider;
    }

    @PostMapping("/explain")
    public ResponseEntity<AiExplanationResponse> explain(
            @Valid @RequestBody AiExplanationRequest request) {
        AiExplanationResponse response = aiExplainerProvider.explainCode(request).join();
        return ResponseEntity.ok(response);
    }
}
