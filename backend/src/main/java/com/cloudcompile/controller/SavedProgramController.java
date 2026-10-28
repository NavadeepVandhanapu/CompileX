package com.cloudcompile.controller;

import com.cloudcompile.dto.CreateSavedProgramRequest;
import com.cloudcompile.dto.SavedProgramDto;
import com.cloudcompile.dto.SubmissionResponse;
import com.cloudcompile.dto.UpdateSavedProgramRequest;
import com.cloudcompile.security.UserPrincipal;
import com.cloudcompile.service.SavedProgramService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class SavedProgramController {

    private final SavedProgramService savedProgramService;

    public SavedProgramController(SavedProgramService savedProgramService) {
        this.savedProgramService = savedProgramService;
    }

    @GetMapping("/saved-programs")
    public ResponseEntity<List<SavedProgramDto>> getSavedPrograms(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        List<SavedProgramDto> programs = savedProgramService.getSavedProgramsForUser(principal.id(), page, size);
        return ResponseEntity.ok(programs);
    }

    @GetMapping("/saved-programs/{id}")
    public ResponseEntity<SavedProgramDto> getSavedProgram(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id
    ) {
        SavedProgramDto program = savedProgramService.getSavedProgram(id, principal.id());
        return ResponseEntity.ok(program);
    }

    @PostMapping("/saved-programs")
    public ResponseEntity<SavedProgramDto> createSavedProgram(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateSavedProgramRequest request
    ) {
        SavedProgramDto created = savedProgramService.createSavedProgram(principal.id(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/saved-programs/{id}")
    public ResponseEntity<SavedProgramDto> updateSavedProgram(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody UpdateSavedProgramRequest request
    ) {
        SavedProgramDto updated = savedProgramService.updateSavedProgram(id, principal.id(), request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/saved-programs/{id}")
    public ResponseEntity<Void> deleteSavedProgram(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id
    ) {
        savedProgramService.deleteSavedProgram(id, principal.id());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/history")
    public ResponseEntity<List<SubmissionResponse>> getHistory(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        List<SubmissionResponse> history = savedProgramService.getUserExecutionHistory(principal.id(), page, size);
        return ResponseEntity.ok(history);
    }
}
