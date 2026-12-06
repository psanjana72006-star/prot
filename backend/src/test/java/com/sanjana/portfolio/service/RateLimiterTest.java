package com.sanjana.portfolio.service;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;

import static org.assertj.core.api.Assertions.assertThat;

class RateLimiterTest {

    /** A clock we can move forward by hand, so the test doesn't have to wait 10 real minutes. */
    static class ManualClock extends Clock {
        Instant now = Instant.parse("2026-12-06T10:00:00Z");
        @Override public ZoneId getZone() { return ZoneId.of("UTC"); }
        @Override public Clock withZone(ZoneId zone) { return this; }
        @Override public Instant instant() { return now; }
    }

    @Test
    void allowsUpToTheLimitThenBlocksThenRecovers() {
        ManualClock clock = new ManualClock();
        RateLimiter limiter = new RateLimiter(2, Duration.ofMinutes(10), clock);

        assertThat(limiter.tryAcquire("1.2.3.4")).isTrue();
        assertThat(limiter.tryAcquire("1.2.3.4")).isTrue();
        assertThat(limiter.tryAcquire("1.2.3.4")).isFalse();   // third within 10 min: blocked
        assertThat(limiter.tryAcquire("5.6.7.8")).isTrue();    // a different visitor is fine

        clock.now = clock.now.plus(Duration.ofMinutes(11));    // time passes
        assertThat(limiter.tryAcquire("1.2.3.4")).isTrue();    // allowed again
    }
}
