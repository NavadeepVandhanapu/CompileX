package com.cloudcompile.controller;

import com.cloudcompile.dto.LanguageDto;
import com.cloudcompile.service.LanguageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/languages")
public class LanguageController {

    private final LanguageService languageService;

    public LanguageController(LanguageService languageService) {
        this.languageService = languageService;
    }

    @GetMapping
    public ResponseEntity<List<LanguageDto>> getLanguages() {
        return ResponseEntity.ok(languageService.getSupportedLanguages());
    }

    @GetMapping("/{id}")
    public ResponseEntity<LanguageDto> getLanguageById(@PathVariable String id) {
        return ResponseEntity.ok(languageService.getLanguageById(id));
    }
}
