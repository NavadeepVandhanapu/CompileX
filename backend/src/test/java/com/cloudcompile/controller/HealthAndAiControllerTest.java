package com.cloudcompile.controller;

import com.cloudcompile.dto.AiExplanationRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class HealthAndAiControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("GET /api/v1/health returns status UP with platform metadata")
    void getHealth_ReturnsUp() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.service").value("CloudCompile-API"))
                .andExpect(jsonPath("$.executionWorker").value(containsString("Mock Worker Adapter")))
                .andExpect(jsonPath("$.uptimeMs").isNumber());
    }

    @Test
    @DisplayName("POST /api/v1/ai/explain performs offline heuristic code analysis")
    void explainCode_ValidPayload_ReturnsAnalysis() throws Exception {
        AiExplanationRequest request = new AiExplanationRequest(
                "python",
                "for i in range(n):\n    for j in range(n):\n        print(i, j)",
                null,
                "complexity review"
        );

        mockMvc.perform(post("/api/v1/ai/explain")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.complexityTime").value("O(n^2)"))
                .andExpect(jsonPath("$.isMock").value(true))
                .andExpect(jsonPath("$.providerName").value(containsString("Offline")));
    }
}
