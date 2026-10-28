package com.cloudcompile.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.HashMap;
import java.util.Map;

@Configuration
public class RabbitMqConfig {

    public static final String COMPILATION_EXCHANGE = "cloudcompile.direct";
    public static final String DEAD_LETTER_EXCHANGE = "cloudcompile.dlx";

    public static final String COMPILATION_QUEUE = "cloudcompile.jobs";
    public static final String DEAD_LETTER_QUEUE = "cloudcompile.jobs.dlq";
    public static final String TRACING_QUEUE = "cloudcompile.trace.jobs";

    public static final String COMPILATION_ROUTING_KEY = "compile.job";
    public static final String DEAD_LETTER_ROUTING_KEY = "compile.job.dlq";
    public static final String TRACING_ROUTING_KEY = "compile.trace.job";

    @Bean
    public DirectExchange compilationExchange() {
        return new DirectExchange(COMPILATION_EXCHANGE, true, false);
    }

    @Bean
    public DirectExchange deadLetterExchange() {
        return new DirectExchange(DEAD_LETTER_EXCHANGE, true, false);
    }

    @Bean
    public Queue deadLetterQueue() {
        return QueueBuilder.durable(DEAD_LETTER_QUEUE).build();
    }

    @Bean
    public Queue compilationQueue() {
        Map<String, Object> args = new HashMap<>();
        args.put("x-dead-letter-exchange", DEAD_LETTER_EXCHANGE);
        args.put("x-dead-letter-routing-key", DEAD_LETTER_ROUTING_KEY);
        args.put("x-max-priority", 10);
        return QueueBuilder.durable(COMPILATION_QUEUE)
                .withArguments(args)
                .build();
    }

    @Bean
    public Queue tracingQueue() {
        Map<String, Object> args = new HashMap<>();
        args.put("x-dead-letter-exchange", DEAD_LETTER_EXCHANGE);
        args.put("x-dead-letter-routing-key", DEAD_LETTER_ROUTING_KEY);
        return QueueBuilder.durable(TRACING_QUEUE)
                .withArguments(args)
                .build();
    }

    @Bean
    public Binding compilationBinding(Queue compilationQueue, DirectExchange compilationExchange) {
        return BindingBuilder.bind(compilationQueue).to(compilationExchange).with(COMPILATION_ROUTING_KEY);
    }

    @Bean
    public Binding deadLetterBinding(Queue deadLetterQueue, DirectExchange deadLetterExchange) {
        return BindingBuilder.bind(deadLetterQueue).to(deadLetterExchange).with(DEAD_LETTER_ROUTING_KEY);
    }

    @Bean
    public Binding tracingBinding(Queue tracingQueue, DirectExchange compilationExchange) {
        return BindingBuilder.bind(tracingQueue).to(compilationExchange).with(TRACING_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory, MessageConverter jsonMessageConverter) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jsonMessageConverter);
        template.setChannelTransacted(true);
        template.setBeforePublishPostProcessors(message -> {
            message.getMessageProperties().setDeliveryMode(MessageDeliveryMode.PERSISTENT);
            return message;
        });
        return template;
    }
}
