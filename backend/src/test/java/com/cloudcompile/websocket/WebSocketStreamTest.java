package com.cloudcompile.websocket;

import com.cloudcompile.model.SubmissionStatus;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class WebSocketStreamTest {

    @Test
    @DisplayName("ExecutionStreamService formats and broadcasts events to submission-specific topic")
    void testBroadcastEventToCorrectTopic() {
        SimpMessagingTemplate messagingTemplate = mock(SimpMessagingTemplate.class);
        ExecutionStreamService streamService = new ExecutionStreamService(messagingTemplate);

        String submissionId = "sub-test-ws-123";
        ExecutionStreamEvent event = ExecutionStreamEvent.completed(
                submissionId,
                SubmissionStatus.ACCEPTED,
                "Program output",
                52L,
                0
        );

        streamService.broadcastEvent(submissionId, event);

        ArgumentCaptor<String> destCaptor = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<ExecutionStreamEvent> eventCaptor = ArgumentCaptor.forClass(ExecutionStreamEvent.class);

        verify(messagingTemplate, times(1)).convertAndSend(destCaptor.capture(), eventCaptor.capture());

        assertThat(destCaptor.getValue()).isEqualTo("/topic/submissions/" + submissionId);
        assertThat(eventCaptor.getValue().submissionId()).isEqualTo(submissionId);
        assertThat(eventCaptor.getValue().status()).isEqualTo(SubmissionStatus.ACCEPTED);
        assertThat(eventCaptor.getValue().payload()).isEqualTo("Program output");
        assertThat(eventCaptor.getValue().executionTimeMs()).isEqualTo(52L);
    }

    @Test
    @DisplayName("Status change events format correctly with RUNNING status")
    void testStatusChangeEventFormatting() {
        ExecutionStreamEvent event = ExecutionStreamEvent.statusChange("sub-run", SubmissionStatus.RUNNING);
        assertThat(event.eventType()).isEqualTo("STATUS");
        assertThat(event.status()).isEqualTo(SubmissionStatus.RUNNING);
        assertThat(event.payload()).isEqualTo("RUNNING");
    }
}
