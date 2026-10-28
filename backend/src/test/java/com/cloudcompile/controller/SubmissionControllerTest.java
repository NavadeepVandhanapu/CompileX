package com.cloudcompile.controller;

import com.cloudcompile.dto.CreateSubmissionRequest;
import com.cloudcompile.model.Language;
import com.cloudcompile.service.SubmissionService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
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

import com.cloudcompile.repository.SubmissionRepository;
import com.cloudcompile.scheduler.JobPublisher;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest
@AutoConfigureMockMvc
class SubmissionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private SubmissionService submissionService;

    @Autowired
    private SubmissionRepository submissionRepository;

    @MockitoBean
    private JobPublisher jobPublisher;

    @BeforeEach
    void setUp() {
        submissionRepository.deleteAll();
    }

    @Test
    @DisplayName("POST /api/v1/submissions returns 202 Accepted with UUID and QUEUED status")
    void createSubmission_ValidPayload_Returns202Accepted() throws Exception {
        CreateSubmissionRequest request = new CreateSubmissionRequest(
                Language.JAVA,
                "public class Main { public static void main(String[] args) { System.out.println(\"Hello\"); } }",
                "sample stdin",
                false
        );

        mockMvc.perform(post("/api/v1/submissions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.language").value("java"))
                .andExpect(jsonPath("$.status").value("QUEUED"))
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andExpect(jsonPath("$.traceRequested").value(false));
    }

    @Test
    @DisplayName("POST /api/v1/submissions rejects blank source code with 400 Bad Request")
    void createSubmission_BlankCode_Returns400BadRequest() throws Exception {
        String jsonPayload = """
                {
                    "language": "python",
                    "sourceCode": "   ",
                    "stdin": ""
                }
                """;

        mockMvc.perform(post("/api/v1/submissions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Validation Failed"))
                .andExpect(jsonPath("$.fieldErrors.sourceCode").isNotEmpty());
    }

    @Test
    @DisplayName("POST /api/v1/submissions rejects oversized source code (>64 KB) with 400 Bad Request")
    void createSubmission_OversizedCode_Returns400BadRequest() throws Exception {
        String oversizedCode = "a".repeat(65537); // 64 KB + 1 byte
        CreateSubmissionRequest request = new CreateSubmissionRequest(
                Language.PYTHON,
                oversizedCode,
                "",
                false
        );

        mockMvc.perform(post("/api/v1/submissions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.sourceCode").value(containsString("64 KB")));
    }

    @Test
    @DisplayName("POST /api/v1/submissions rejects unsupported language with 400 Bad Request")
    void createSubmission_UnsupportedLanguage_Returns400BadRequest() throws Exception {
        String invalidLanguageJson = """
                {
                    "language": "unsupported_lang",
                    "sourceCode": "print('hello')",
                    "stdin": ""
                }
                """;

        mockMvc.perform(post("/api/v1/submissions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidLanguageJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(containsString("Unsupported programming language")));
    }

    @Test
    @DisplayName("GET /api/v1/submissions/{id} returns 200 OK for existing submission")
    void getSubmission_ExistingId_Returns200Ok() throws Exception {
        CreateSubmissionRequest request = new CreateSubmissionRequest(
                Language.CPP,
                "#include <iostream>\nint main() { return 0; }",
                "",
                false
        );
        var created = submissionService.createSubmission(request);

        mockMvc.perform(get("/api/v1/submissions/" + created.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(created.getId()))
                .andExpect(jsonPath("$.language").value("cpp"))
                .andExpect(jsonPath("$.status").value("QUEUED"));
    }

    @Test
    @DisplayName("GET /api/v1/submissions/{id} returns 404 Not Found for non-existent submission")
    void getSubmission_NonExistentId_Returns404NotFound() throws Exception {
        mockMvc.perform(get("/api/v1/submissions/non-existent-uuid-12345"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Submission Not Found"))
                .andExpect(jsonPath("$.message").value(containsString("non-existent-uuid-12345")));
    }
}
