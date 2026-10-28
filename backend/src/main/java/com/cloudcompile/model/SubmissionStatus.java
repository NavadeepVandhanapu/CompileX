package com.cloudcompile.model;

/**
 * Standard execution statuses defined in the IEEE research paper specification.
 */
public enum SubmissionStatus {
    QUEUED,
    RUNNING,
    ACCEPTED,
    COMPILATION_ERROR,
    RUNTIME_ERROR,
    TIMEOUT,
    RESOURCE_LIMIT_EXCEEDED,
    INFRASTRUCTURE_ERROR
}
