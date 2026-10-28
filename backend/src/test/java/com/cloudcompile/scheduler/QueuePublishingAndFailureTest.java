package com.cloudcompile.scheduler;

import com.cloudcompile.dto.CreateSubmissionRequest;
import com.cloudcompile.exception.QueuePublishingException;
import com.cloudcompile.model.Language;
import com.cloudcompile.repository.SubmissionRepository;
import com.cloudcompile.service.SubmissionService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class QueuePublishingAndFailureTest {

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
    void cleanUp() {
        submissionRepository.deleteAll();
        reset(jobPublisher);
    }

    @Test
    @DisplayName("Submission creation enqueues job with persistent delivery parameters")
    void testSuccessfulJobPublishing() {
        CreateSubmissionRequest request = new CreateSubmissionRequest(
                Language.JAVA,
                "public class Main { public static void main(String[] args) {} }",
                "test input",
                false
        );

        var submission = submissionService.createSubmission(request);

        ArgumentCaptor<JobPayload> payloadCaptor = ArgumentCaptor.forClass(JobPayload.class);
        verify(jobPublisher, times(1)).publishJob(payloadCaptor.capture());

        JobPayload captured = payloadCaptor.getValue();
        assertThat(captured.submissionId()).isEqualTo(submission.getId());
        assertThat(captured.language()).isEqualTo("java");
        assertThat(captured.stdin()).isEqualTo("test input");
        assertThat(captured.traceRequested()).isFalse();
    }

    @Test
    @DisplayName("Rolls back transaction honestly when queue enqueueing fails")
    void testQueueFailureRollsBackSubmission() {
        doThrow(new QueuePublishingException("RabbitMQ connection refused", new RuntimeException("Broker down")))
                .when(jobPublisher).publishJob(any(JobPayload.class));

        CreateSubmissionRequest request = new CreateSubmissionRequest(
                Language.PYTHON,
                "print('Will fail enqueueing')",
                "",
                false
        );

        assertThatThrownBy(() -> submissionService.createSubmission(request))
                .isInstanceOf(QueuePublishingException.class)
                .hasMessageContaining("RabbitMQ connection refused");

        // Verify transaction was rolled back and no phantom submission exists in DB
        assertThat(submissionRepository.findAll()).isEmpty();
    }

    @Test
    @DisplayName("POST /api/v1/submissions returns 503 Service Unavailable when queue publishing fails")
    void testPostSubmissionReturns503OnQueueFailure() throws Exception {
        doThrow(new QueuePublishingException("Broker offline", new RuntimeException("Connection timed out")))
                .when(jobPublisher).publishJob(any(JobPayload.class));

        CreateSubmissionRequest request = new CreateSubmissionRequest(
                Language.C,
                "int main() { return 0; }",
                "",
                false
        );

        mockMvc.perform(post("/api/v1/submissions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.status").value(503))
                .andExpect(jsonPath("$.error").value("Message Queue Unavailable"))
                .andExpect(jsonPath("$.message").value(containsString("Broker offline")));
    }
}
