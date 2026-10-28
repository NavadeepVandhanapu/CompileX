package com.cloudcompile.security;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory brute-force defense tracking failed authentication attempts.
 */
@Component
public class LoginRateLimiter {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final long LOCKOUT_SECONDS = 60;

    private static class AttemptRecord {
        int count;
        Instant firstAttempt;
        Instant lockoutUntil;

        AttemptRecord() {
            this.count = 1;
            this.firstAttempt = Instant.now();
            this.lockoutUntil = null;
        }
    }

    private final Map<String, AttemptRecord> attempts = new ConcurrentHashMap<>();

    public boolean isBlocked(String key) {
        AttemptRecord record = attempts.get(key);
        if (record == null) return false;

        Instant now = Instant.now();
        if (record.lockoutUntil != null) {
            if (now.isBefore(record.lockoutUntil)) {
                return true;
            } else {
                // Lockout expired, reset record
                attempts.remove(key);
                return false;
            }
        }

        // Check if window expired
        if (record.firstAttempt.plusSeconds(LOCKOUT_SECONDS).isBefore(now)) {
            attempts.remove(key);
            return false;
        }

        return record.count >= MAX_FAILED_ATTEMPTS;
    }

    public void recordFailedAttempt(String key) {
        Instant now = Instant.now();
        attempts.compute(key, (k, existing) -> {
            if (existing == null || existing.firstAttempt.plusSeconds(LOCKOUT_SECONDS).isBefore(now)) {
                return new AttemptRecord();
            }
            existing.count++;
            if (existing.count >= MAX_FAILED_ATTEMPTS) {
                existing.lockoutUntil = now.plusSeconds(LOCKOUT_SECONDS);
            }
            return existing;
        });
    }

    public void recordSuccess(String key) {
        attempts.remove(key);
    }

    public void clear() {
        attempts.clear();
    }
}
