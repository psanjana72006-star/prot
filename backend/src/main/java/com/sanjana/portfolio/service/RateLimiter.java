package com.sanjana.portfolio.service;

import org.springframework.beans.factory.annotation.Value;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Stops one visitor (one IP address) from sending lots of messages in a short time,
 * which protects your inbox and your free email quota from spam bots.
 *
 * Default: at most 5 messages per IP every 10 minutes.
 * Kept in memory, so it resets when the server restarts. That's fine for a portfolio.
 */
public class RateLimiter {

    private final int maxRequests;
    private final Duration window;
    private final Clock clock;
    private final Map<String, Deque<Instant>> hits = new ConcurrentHashMap<>();

    public RateLimiter(@Value("${app.rate-limit.max-requests}") int maxRequests,
                       @Value("${app.rate-limit.window-minutes}") long windowMinutes) {
        this(maxRequests, Duration.ofMinutes(windowMinutes), Clock.systemUTC());
    }

    RateLimiter(int maxRequests, Duration window, Clock clock) {
        this.maxRequests = maxRequests;
        this.window = window;
        this.clock = clock;
    }

    /** Returns true if this IP may send now (and records the attempt), false if it's over the limit. */
    public boolean tryAcquire(String ip) {
        Instant now = clock.instant();
        Instant cutoff = now.minus(window);
        Deque<Instant> times = hits.computeIfAbsent(ip, k -> new ArrayDeque<>());
        synchronized (times) {
            while (!times.isEmpty() && times.peekFirst().isBefore(cutoff)) {
                times.pollFirst();
            }
            if (times.size() >= maxRequests) {
                return false;
            }
            times.addLast(now);
            return true;
        }
    }

    /** Forget everything (used by the tests). */
    public void reset() {
        hits.clear();
    }
}
