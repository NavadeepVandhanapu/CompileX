package com.cloudcompile.controller;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class LanguageControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("GET /api/v1/languages returns all 4 supported languages with metadata")
    void getLanguages_ReturnsAllSupportedLanguages() throws Exception {
        mockMvc.perform(get("/api/v1/languages"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(4)))
                .andExpect(jsonPath("$[*].id", containsInAnyOrder("java", "python", "c", "cpp")))
                .andExpect(jsonPath("$[?(@.id == 'java')].version").value(hasItem("OpenJDK 23")))
                .andExpect(jsonPath("$[?(@.id == 'python')].version").value(hasItem("Python 3.12")))
                .andExpect(jsonPath("$[?(@.id == 'c')].compiler").value(hasItem("gcc 13.2")))
                .andExpect(jsonPath("$[?(@.id == 'cpp')].compiler").value(hasItem("g++ 13.2")));
    }

    @Test
    @DisplayName("GET /api/v1/languages/{id} returns details for specific language")
    void getLanguageById_ValidId_ReturnsLanguageDetails() throws Exception {
        mockMvc.perform(get("/api/v1/languages/python"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("python"))
                .andExpect(jsonPath("$.name").value("Python"))
                .andExpect(jsonPath("$.fileName").value("main.py"))
                .andExpect(jsonPath("$.defaultCode").isNotEmpty());
    }

    @Test
    @DisplayName("GET /api/v1/languages/{id} rejects unknown language with 400 Bad Request")
    void getLanguageById_UnknownId_Returns400BadRequest() throws Exception {
        mockMvc.perform(get("/api/v1/languages/unknown_lang"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Invalid Parameter"));
    }
}
