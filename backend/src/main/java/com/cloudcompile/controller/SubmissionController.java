package com.cloudcompile.controller;

import com.cloudcompile.dto.CreateSubmissionRequest;
import com.cloudcompile.dto.SubmissionResponse;
import com.cloudcompile.entity.SubmissionEntity;
import com.cloudcompile.security.UserPrincipal;
import com.cloudcompile.service.SubmissionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/submissions")
public class SubmissionController {

    private final SubmissionService submissionService;

    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    /**
     * Accepts a code compilation/execution submission.
     * Enforces Bean Validation on source-code and stdin size limits.
     * Returns HTTP 202 Accepted with unique submission UUID and QUEUED status.
     */
    @PostMapping
    public ResponseEntity<SubmissionResponse> createSubmission(
            @Valid @RequestBody CreateSubmissionRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        String userId = principal != null ? principal.id() : null;
        SubmissionEntity submission = submissionService.createSubmission(request, userId);
        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(SubmissionResponse.from(submission));
    }

    /**
     * Retrieves the status and execution result of an existing submission by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<SubmissionResponse> getSubmission(@PathVariable String id) {
        SubmissionEntity submission = submissionService.getSubmissionById(id);
        return ResponseEntity.ok(SubmissionResponse.from(submission));
    }
}
