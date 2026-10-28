package com.cloudcompile.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.lang.management.ManagementFactory;
import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
public class HealthController {

    @GetMapping
    public ResponseEntity<Map<String, Object>> getHealth() {
        long uptimeMs = ManagementFactory.getRuntimeMXBean().getUptime();

        Map<String, Object> healthInfo = Map.of(
                "status", "UP",
                "service", "CloudCompile-API",
                "version", "0.0.1-SNAPSHOT",
                "environment", "Stage A (Local Development)",
                "executionWorker", "Mock Worker Adapter (Simulated / No Docker Required)",
                "uptimeMs", uptimeMs,
                "timestamp", Instant.now().toString()
        );

        return ResponseEntity.ok(healthInfo);
    }
}
