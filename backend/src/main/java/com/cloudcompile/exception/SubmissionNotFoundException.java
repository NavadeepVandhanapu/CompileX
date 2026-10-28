package com.cloudcompile.exception;

public class SubmissionNotFoundException extends RuntimeException {
    public SubmissionNotFoundException(String id) {
        super("Submission with ID '" + id + "' was not found.");
    }
}
