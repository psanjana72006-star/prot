package com.sanjana.portfolio.dto;

import java.time.Instant;

/**
 * What the API sends back after a message is saved.
 * We only return safe information (an id and a timestamp), never other people's messages.
 */
public record ContactResponse(Long id, String status, Instant receivedAt) {
}
