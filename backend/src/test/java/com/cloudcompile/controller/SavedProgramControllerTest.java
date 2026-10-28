package com.cloudcompile.controller;

import com.cloudcompile.dto.CreateSavedProgramRequest;
import com.cloudcompile.dto.CreateSubmissionRequest;
import com.cloudcompile.dto.UpdateSavedProgramRequest;
import com.cloudcompile.entity.UserEntity;
import com.cloudcompile.model.Language;
import com.cloudcompile.repository.SavedProgramRepository;
import com.cloudcompile.repository.SubmissionRepository;
import com.cloudcompile.repository.UserRepository;
import com.cloudcompile.scheduler.JobPublisher;
import com.cloudcompile.security.JwtTokenProvider;
import com.cloudcompile.service.SubmissionService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class SavedProgramControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SavedProgramRepository savedProgramRepository;

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private SubmissionService submissionService;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @MockitoBean
    private JobPublisher jobPublisher;

    private UserEntity userA;
    private UserEntity userB;
    private String tokenA;
    private String tokenB;

    @BeforeEach
    void setUp() {
        savedProgramRepository.deleteAll();
        submissionRepository.deleteAll();
        userRepository.deleteAll();

        userA = userRepository.save(new UserEntity("alice", "alice@example.com", "hashA"));
        userB = userRepository.save(new UserEntity("bob", "bob@example.com", "hashB"));

        tokenA = jwtTokenProvider.createToken(userA.getId(), userA.getUsername(), userA.getRole());
        tokenB = jwtTokenProvider.createToken(userB.getId(), userB.getUsername(), userB.getRole());
    }

    @Test
    @DisplayName("POST /api/v1/saved-programs creates program associated with authenticated user")
    void testCreateSavedProgram() throws Exception {
        CreateSavedProgramRequest request = new CreateSavedProgramRequest(
                "Binary Search Algorithm",
                "java",
                "public class BinarySearch {}",
                "10 20 30"
        );

        mockMvc.perform(post("/api/v1/saved-programs")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.title").value("Binary Search Algorithm"))
                .andExpect(jsonPath("$.languageId").value("java"));

        assertThat(savedProgramRepository.findByUserIdOrderByUpdatedAtDesc(userA.getId())).hasSize(1);
    }

    @Test
    @DisplayName("Cross-User Isolation: User B cannot read User A's saved program (403 Forbidden)")
    void testCrossUserReadRejected() throws Exception {
        // User A creates a program
        CreateSavedProgramRequest request = new CreateSavedProgramRequest(
                "Alice's Secret Code",
                "python",
                "print('Alice secret')",
                ""
        );
        String createdJson = mockMvc.perform(post("/api/v1/saved-programs")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        String programId = objectMapper.readTree(createdJson).get("id").asText();

        // User B attempts to access User A's program
        mockMvc.perform(get("/api/v1/saved-programs/" + programId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error").value("Access Denied"));
    }

    @Test
    @DisplayName("Cross-User Isolation: User B cannot update User A's saved program (403 Forbidden)")
    void testCrossUserUpdateRejected() throws Exception {
        CreateSavedProgramRequest request = new CreateSavedProgramRequest(
                "Original Title",
                "c",
                "int main() { return 0; }",
                ""
        );
        String createdJson = mockMvc.perform(post("/api/v1/saved-programs")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andReturn().getResponse().getContentAsString();
        String programId = objectMapper.readTree(createdJson).get("id").asText();

        UpdateSavedProgramRequest updateReq = new UpdateSavedProgramRequest(
                "Malicious Hacked Title",
                "int main() { return 1; }",
                ""
        );

        mockMvc.perform(put("/api/v1/saved-programs/" + programId)
                        .header("Authorization", "Bearer " + tokenB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Cross-User Isolation: User B cannot delete User A's saved program (403 Forbidden)")
    void testCrossUserDeleteRejected() throws Exception {
        CreateSavedProgramRequest request = new CreateSavedProgramRequest("Protected Code", "cpp", "int main(){}", "");
        String createdJson = mockMvc.perform(post("/api/v1/saved-programs")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andReturn().getResponse().getContentAsString();
        String programId = objectMapper.readTree(createdJson).get("id").asText();

        mockMvc.perform(delete("/api/v1/saved-programs/" + programId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isForbidden());

        // Verify program still exists
        assertThat(savedProgramRepository.findById(programId)).isPresent();
    }

    @Test
    @DisplayName("GET /api/v1/history returns only submissions belonging to authenticated user")
    void testUserHistoryIsolation() throws Exception {
        // Alice submits code
        CreateSubmissionRequest reqAlice = new CreateSubmissionRequest(Language.PYTHON, "print('Alice')", "", false);
        submissionService.createSubmission(reqAlice, userA.getId());

        // Bob submits code
        CreateSubmissionRequest reqBob = new CreateSubmissionRequest(Language.JAVA, "class Main{}", "", false);
        submissionService.createSubmission(reqBob, userB.getId());

        // Alice requests history
        mockMvc.perform(get("/api/v1/history")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].language").value("python"));

        // Bob requests history
        mockMvc.perform(get("/api/v1/history")
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].language").value("java"));
    }
}
