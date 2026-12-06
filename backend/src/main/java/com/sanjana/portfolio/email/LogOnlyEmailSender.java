package com.sanjana.portfolio.email;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Used when no BREVO_API_KEY is configured (e.g. on your laptop).
 * Instead of sending, it prints the email to the terminal so you can see exactly
 * what would have been sent.
 */
public class LogOnlyEmailSender implements EmailSender {

    private static final Logger log = LoggerFactory.getLogger(LogOnlyEmailSender.class);

    @Override
    public void send(EmailMessage m) {
        log.info("""

                ---- EMAIL (not sent: BREVO_API_KEY is not set) ----
                To:       {}
                Reply-To: {}
                Subject:  {}

                {}
                ----------------------------------------------------""",
                m.toEmail(), m.replyTo(), m.subject(), m.text());
    }
}
