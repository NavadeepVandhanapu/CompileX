package com.cloudcompile.service;

import com.cloudcompile.dto.CreateSubmissionRequest;
import com.cloudcompile.exception.SubmissionNotFoundException;
import com.cloudcompile.model.Submission;
import com.cloudcompile.model.SubmissionStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SubmissionService {

    private final Map<String, Submission> submissionStore = new ConcurrentHashMap<>();

    public Submission createSubmission(CreateSubmissionRequest request) {
        String id = UUID.randomUUID().toString();
        Submission submission = new Submission(
                id,
                request.language(),
                request.sourceCode(),
                request.stdin(),
                request.traceRequested() != null && request.traceRequested()
        );

        submissionStore.put(id, submission);
        return submission;
    }

    public Submission getSubmissionById(String id) {
        Submission submission = submissionStore.get(id);
        if (submission == null) {
            throw new SubmissionNotFoundException(id);
        }
        return submission;
    }

    public List<Submission> getAllSubmissions() {
        return new ArrayList<>(submissionStore.values());
    }

    public void updateSubmissionStatus(String id, SubmissionStatus newStatus) {
        Submission submission = getSubmissionById(id);
        submission.setStatus(newStatus);
    }

    public void clearStore() {
        submissionStore.clear();
    }
}
