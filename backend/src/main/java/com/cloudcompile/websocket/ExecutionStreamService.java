package com.cloudcompile.websocket;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class ExecutionStreamService {

    private static final Logger log = LoggerFactory.getLogger(ExecutionStreamService.class);

    private final SimpMessagingTemplate messagingTemplate;

    public ExecutionStreamService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void broadcastEvent(String submissionId, ExecutionStreamEvent event) {
        String destination = "/topic/submissions/" + submissionId;
        log.debug("Broadcasting WebSocket event '{}' to destination '{}'", event.eventType(), destination);
        try {
            messagingTemplate.convertAndSend(destination, event);
        } catch (Exception e) {
            log.warn("Failed to send WebSocket message for submission '{}': {}", submissionId, e.getMessage());
        }
    }
}
