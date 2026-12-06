package com.sanjana.portfolio.service;

import com.sanjana.portfolio.mail.ContactEmailFactory;
import com.sanjana.portfolio.mail.ResendClient;
import com.sanjana.portfolio.model.ContactMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
/**
 * Emails you (MAIL_TO) every time someone sends the contact form.
 *
 * @Async means the email is sent in the background: the visitor gets their
 * "Posted!" reply straight away and never waits for the email provider.
 * The message is already saved in the database, so even if the email fails
 * nothing is lost; the failure is written to the server log.
 *
 * If RESEND_API_KEY is not set (e.g. on your laptop), emails are simply
 * switched off and the log says so. Everything else still works.
 */
public class EmailNotifier {

    private static final Logger log = LoggerFactory.getLogger(EmailNotifier.class);

    private final ResendClient client; // null when email is switched off
    private final String to;
    private final String from;

    public EmailNotifier(@Value("${app.mail.resend-api-key:}") String apiKey,
                         @Value("${app.mail.to}") String to,
                         @Value("${app.mail.from}") String from) {
        this.to = to;
        this.from = from;
        if (apiKey == null || apiKey.isBlank()) {
            this.client = null;
            log.warn("Email notifications are OFF: set RESEND_API_KEY to receive contact messages by email.");
        } else {
            this.client = new ResendClient(apiKey);
            log.info("Email notifications are ON: contact messages will be emailed to {}", to);
        }
    }

    public boolean isEnabled() {
        return client != null;
    }

    @Async
    public void notifyNewMessage(ContactMessage message) {
        if (client == null) {
            log.info("Email is off, so message id={} was only saved to the database.", message.getId());
            return;
        }
        try {
            client.send(ContactEmailFactory.build(to, from, message.getId(), message.getName(),
                    message.getEmail(), message.getMessage(), message.getCreatedAt()));
            log.info("Emailed contact message id={} to {}", message.getId(), to);
        } catch (ResendClient.EmailSendException e) {
            log.error("Could not email contact message id={}: {}", message.getId(), e.getMessage());
        }
    }
}
