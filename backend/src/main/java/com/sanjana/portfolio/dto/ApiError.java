package com.sanjana.portfolio.dto;

import java.time.Instant;
import java.util.Map;

/**
 * One consistent error format for every failure, so the React app always knows
 * what to expect.
 *
 * Example:
 * { "status": 400, "error": "Validation failed",
 *   "fieldErrors": { "email": "That email address doesn't look right." },
 *   "timestamp": "..." }
 */
public record ApiError(int status, String error, Map<String, String> fieldErrors, Instant timestamp) {

    public static ApiError of(int status, String error) {
        return new ApiError(status, error, Map.of(), Instant.now());
    }

    public static ApiError withFields(int status, String error, Map<String, String> fieldErrors) {
        return new ApiError(status, error, fieldErrors, Instant.now());
    }
}
