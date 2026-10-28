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
class ExerciseControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("GET /api/v1/exercises returns learning challenges")
    void getExercises_ReturnsList() throws Exception {
        mockMvc.perform(get("/api/v1/exercises"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(3))))
                .andExpect(jsonPath("$[?(@.dsaAnimationType == 'SORTING')].id").value(hasItem("ex-02-bubble-sort")))
                .andExpect(jsonPath("$[?(@.dsaAnimationType == 'BINARY_SEARCH')].id").value(hasItem("ex-03-binary-search")));
    }

    @Test
    @DisplayName("GET /api/v1/exercises/{id} returns exercise by ID")
    void getExerciseById_ExistingId_ReturnsExercise() throws Exception {
        mockMvc.perform(get("/api/v1/exercises/ex-02-bubble-sort"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("ex-02-bubble-sort"))
                .andExpect(jsonPath("$.title").value(containsString("Bubble Sort")));
    }
}
