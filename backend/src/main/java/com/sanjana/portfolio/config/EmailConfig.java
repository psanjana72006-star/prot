package com.sanjana.portfolio.config;

import com.sanjana.portfolio.email.BrevoEmailSender;
import com.sanjana.portfolio.email.EmailSender;
import com.sanjana.portfolio.email.GmailScriptEmailSender;
import com.sanjana.portfolio.email.LogOnlyEmailSender;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Chooses how emails are sent (first match wins):
 *   APPS_SCRIPT_URL set -> send through your own Gmail (recommended)
 *   BREVO_API_KEY set   -> send through Brevo
 *   neither             -> only print emails in the log
 */
@Configuration
public class EmailConfig {

    private static final Logger log = LoggerFactory.getLogger(EmailConfig.class);

    @Bean
    public EmailSender emailSender(
            @Value("${app.mail.script-url}") String scriptUrl,
            @Value("${app.mail.script-secret}") String scriptSecret,
            @Value("${app.mail.brevo-api-key}") String apiKey,
            @Value("${app.mail.brevo-api-url}") String apiUrl,
            @Value("${app.mail.from-email}") String fromEmail,
            @Value("${app.mail.from-name}") String fromName) {

        // Remove any spaces or line breaks that sneak in when values are copied and pasted.
        scriptUrl = clean(scriptUrl);
        scriptSecret = clean(scriptSecret);
        apiKey = clean(apiKey);

        if (!scriptUrl.isEmpty()) {
            if (scriptSecret.isEmpty()) {
                throw new IllegalStateException("APPS_SCRIPT_SECRET must be set (the same secret as in your Gmail script).");
            }
            log.info("Emails will be sent through your Gmail (Apps Script).");
            return new GmailScriptEmailSender(scriptUrl, scriptSecret, fromName);
        }

        if (!apiKey.isEmpty()) {
            if (fromEmail == null || fromEmail.isBlank()) {
                throw new IllegalStateException("MAIL_FROM must be set to a sender address verified in Brevo.");
            }
            log.info("Emails will be sent through Brevo from {}", fromEmail);
            return new BrevoEmailSender(apiUrl, apiKey, fromEmail, fromName);
        }

        log.warn("No APPS_SCRIPT_URL or BREVO_API_KEY set: emails will be printed to the log, not sent.");
        return new LogOnlyEmailSender();
    }

    private static String clean(String value) {
        return value == null ? "" : value.replaceAll("\\s+", "");
    }
}