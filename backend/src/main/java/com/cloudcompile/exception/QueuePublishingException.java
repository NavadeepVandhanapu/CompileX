package com.cloudcompile.exception;

public class QueuePublishingException extends RuntimeException {
    public QueuePublishingException(String message, Throwable cause) {
        super(message, cause);
    }
}
