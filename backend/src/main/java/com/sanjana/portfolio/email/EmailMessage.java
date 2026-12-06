package com.sanjana.portfolio.email;

/**
 * One email to send. Plain text only: visitors' words are never treated as HTML,
 * so nobody can inject links or scripts into the emails you receive.
 *
 * @param toEmail     who receives it
 * @param toName      their name (may be null)
 * @param replyTo     where "Reply" in your inbox should go (may be null)
 * @param replyToName name for the reply address (may be null)
 * @param subject     subject line
 * @param text        plain-text body
 */
public record EmailMessage(
        String toEmail,
        String toName,
        String replyTo,
        String replyToName,
        String subject,
        String text
) {
}
