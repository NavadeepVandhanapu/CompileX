package com.cloudcompile.security;

import com.cloudcompile.entity.UserEntity;
import com.cloudcompile.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityPenetrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("Penetration: Unauthenticated request to /api/v1/saved-programs is rejected with 403 Forbidden")
    void testUnauthenticatedAccessRejected() throws Exception {
        mockMvc.perform(get("/api/v1/saved-programs"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Penetration: Tampered JWT token is rejected with 403 Forbidden")
    void testTamperedJwtRejected() throws Exception {
        mockMvc.perform(get("/api/v1/saved-programs")
                .header("Authorization", "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalidpayload.tamperedSignature"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Penetration: Oversized submission source code is rejected with 400 Bad Request")
    void testOversizedSourceCodeRejected() throws Exception {
        // Limit is 64KB (65536 chars)
        String hugeCode = "A".repeat(70000);
        String payload = objectMapper.writeValueAsString(Map.of(
                "language", "JAVA",
                "sourceCode", hugeCode
        ));

        mockMvc.perform(post("/api/v1/submissions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Penetration: Malformed JSON payload is rejected gracefully with 400 Bad Request")
    void testMalformedJsonPayload() throws Exception {
        mockMvc.perform(post("/api/v1/submissions")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{ invalid json payload !!!"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Penetration: Unsupported language identifier is rejected with 400 Bad Request")
    void testUnsupportedLanguageRejected() throws Exception {
        String payload = objectMapper.writeValueAsString(Map.of(
                "language", "RUST_OR_BASH_EXPLOIT",
                "sourceCode", "print('hello')"
        ));

        mockMvc.perform(post("/api/v1/submissions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Penetration: Brute-force login attempts trigger HTTP 429 Rate Limit Exceeded")
    void testBruteForceLoginLockout() throws Exception {
        UserEntity user = new UserEntity("victim", "victim@cloudcompile.com", passwordEncoder.encode("Secret123!"));
        userRepository.save(user);

        String badLoginPayload = objectMapper.writeValueAsString(Map.of(
                "username", "victim",
                "password", "WrongPassword!"
        ));

        // 5 bad attempts allowed before lockout
        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(badLoginPayload))
                    .andExpect(status().isUnauthorized());
        }

        // 6th attempt should be blocked by LoginRateLimiter with 429
        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(badLoginPayload))
                .andExpect(status().isTooManyRequests());
    }
}
