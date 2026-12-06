package com.sanjana.portfolio.config;

import com.sanjana.portfolio.email.BrevoEmailSender;
import com.sanjana.portfolio.email.EmailSender;
import com.sanjana.portfolio.email.LogOnlyEmailSender;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Chooses how emails are sent, based on environment variables:
 *   BREVO_API_KEY set     -> really send through Brevo
 *   BREVO_API_KEY missing -> only print emails in the log
 */
@Configuration
public class EmailConfig {

    private static final Logger log = LoggerFactory.getLogger(EmailConfig.class);

    @Bean
    public EmailSender emailSender(
            @Value("${app.mail.brevo-api-key}") String apiKey,
            @Value("${app.mail.brevo-api-url}") String apiUrl,
            @Value("${app.mail.from-email}") String fromEmail,
            @Value("${app.mail.from-name}") String fromName) {
                        // Remove any spaces or line breaks that sneak in when a key is copied and pasted.
        apiKey = apiKey == null ? "" : apiKey.replaceAll("\\s+", "");

        if (apiKey == null || apiKey.isBlank()) {
            log.warn("BREVO_API_KEY is not set: emails will be printed to the log, not sent.");
            return new LogOnlyEmailSender();
        }
        if (fromEmail == null || fromEmail.isBlank()) {
            throw new IllegalStateException("MAIL_FROM must be set to a sender address verified in Brevo.");
        }
        log.info("Emails will be sent through Brevo from {}", fromEmail);
        return new BrevoEmailSender(apiUrl, apiKey, fromEmail, fromName);
    }
}
