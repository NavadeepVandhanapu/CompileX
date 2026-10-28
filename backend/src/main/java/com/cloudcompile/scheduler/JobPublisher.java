package com.cloudcompile.scheduler;

public interface JobPublisher {
    void publishJob(JobPayload payload);
}
