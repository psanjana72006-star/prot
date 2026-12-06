package com.sanjana.portfolio.web;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.LongSupplier;

/**
 * A simple spam guard: each visitor (by IP address) may send at most
 * `maxRequests` messages in any `windowMillis` period.
 *
 * Example with the defaults (5 per 15 minutes): a 6th message within
 * 15 minutes is refused with HTTP 429 "Too Many Requests".
 *
 * It keeps the times of recent requests in memory, so it resets when the
 * server restarts. That's fine for a portfolio. Plain Java, easy to test.
 */
public class RateLimiter {

    private final int maxRequests;
    private final long windowMillis;
    private final LongSupplier clock;
    private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    public RateLimiter(int maxRequests, long windowMillis) {
        this(maxRequests, windowMillis, System::currentTimeMillis);
    }

    /** The clock can be replaced in tests to "fast-forward" time. */
    public RateLimiter(int maxRequests, long windowMillis, LongSupplier clock) {
        if (maxRequests < 1 || windowMillis < 1) {
            throw new IllegalArgumentException("maxRequests and windowMillis must be positive");
        }
        this.maxRequests = maxRequests;
        this.windowMillis = windowMillis;
        this.clock = clock;
    }

    /** Returns true if this visitor may send now (and counts it), false if they must wait. */
    public boolean tryAcquire(String key) {
        long now = clock.getAsLong();
        Deque<Long> times = hits.computeIfAbsent(key == null ? "unknown" : key, k -> new ArrayDeque<>());
        synchronized (times) {
            // forget requests older than the window
            while (!times.isEmpty() && now - times.peekFirst() >= windowMillis) {
                times.pollFirst();
            }
            if (times.size() >= maxRequests) {
                return false;
            }
            times.addLast(now);
        }
        // occasional tidy-up so the map doesn't grow forever
        if (hits.size() > 10_000) {
            hits.entrySet().removeIf(e -> {
                synchronized (e.getValue()) {
                    return e.getValue().isEmpty() || now - e.getValue().peekLast() >= windowMillis;
                }
            });
        }
        return true;
    }

    /** Forget everything (used by tests). */
    public void reset() {
        hits.clear();
    }
}
