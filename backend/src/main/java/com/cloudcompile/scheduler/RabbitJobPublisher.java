package com.cloudcompile.scheduler;

import com.cloudcompile.config.RabbitMqConfig;
import com.cloudcompile.exception.QueuePublishingException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class RabbitJobPublisher implements JobPublisher {

    private static final Logger log = LoggerFactory.getLogger(RabbitJobPublisher.class);

    private final RabbitTemplate rabbitTemplate;

    public RabbitJobPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    @Override
    public void publishJob(JobPayload payload) {
        String routingKey = payload.traceRequested()
                ? RabbitMqConfig.TRACING_ROUTING_KEY
                : RabbitMqConfig.COMPILATION_ROUTING_KEY;

        try {
            log.info("Publishing job to RabbitMQ exchange '{}' with routing key '{}' for submission '{}'",
                    RabbitMqConfig.COMPILATION_EXCHANGE, routingKey, payload.submissionId());

            rabbitTemplate.convertAndSend(
                    RabbitMqConfig.COMPILATION_EXCHANGE,
                    routingKey,
                    payload
            );

            log.info("Successfully enqueued submission job '{}'", payload.submissionId());
        } catch (AmqpException ex) {
            log.error("Failed to publish submission job '{}' to RabbitMQ: {}", payload.submissionId(), ex.getMessage());
            throw new QueuePublishingException("Failed to enqueue execution job to message broker", ex);
        }
    }
}
