package com.sanjana.portfolio.config;

import com.sanjana.portfolio.service.RateLimiter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * App-wide setup:
 *  - @EnableAsync switches on background tasks (used to send emails).
 *  - The RateLimiter bean is the spam guard used by ContactController.
 */
@Configuration
@EnableAsync
public class AppConfig {

    @Bean
    public RateLimiter contactRateLimiter(
            @Value("${app.rate-limit.max-requests:5}") int maxRequests,
            @Value("${app.rate-limit.window-minutes:15}") long windowMinutes) {
        return new RateLimiter(maxRequests, windowMinutes);
    }
}
