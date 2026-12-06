package com.sanjana.portfolio.email;

/**
 * Anything that can send an email.
 *
 * Two implementations:
 *  - BrevoEmailSender:   really sends, through Brevo's HTTPS API (used when BREVO_API_KEY is set)
 *  - LogOnlyEmailSender: just prints the email in the server log (local development, no key)
 *
 * The rest of the code only knows this interface, so swapping providers later
 * (e.g. to Resend or Mailgun) means writing one new class.
 */
public interface EmailSender {

    /** Sends the email or throws EmailException if it could not be sent. */
    void send(EmailMessage message);
}
