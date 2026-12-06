package com.sanjana.portfolio.mail;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/**
 * Writes the email you receive when someone uses the contact form.
 *
 *   Subject:  New message from Asha via your portfolio
 *   Reply-To: asha@example.com      ← pressing Reply in Gmail answers the visitor
 */
public final class ContactEmailFactory {

    private static final DateTimeFormatter WHEN =
            DateTimeFormatter.ofPattern("d MMM yyyy, h:mm a", Locale.ENGLISH).withZone(ZoneId.of("Asia/Kolkata"));

    private ContactEmailFactory() {
    }

    public static ResendClient.Email build(String to, String from, long id, String name, String email,
                                           String message, Instant receivedAt) {
        String when = WHEN.format(receivedAt == null ? Instant.now() : receivedAt) + " IST";
        String subject = "New message from " + oneLine(name) + " via your portfolio";

        String text = """
                You have a new message from your portfolio's contact form.

                From:    %s
                Email:   %s
                Sent:    %s
                Ref:     #%d

                %s

                ---
                Reply to this email to answer %s directly.
                """.formatted(name, email, when, id, message, name);

        String html = """
                <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#141218">
                  <p style="margin:0 0 4px;font-size:12px;letter-spacing:1px;color:#6B2BFF">THE OPEN NOTEBOOK · CONTACT FORM</p>
                  <h2 style="margin:0 0 16px;font-size:22px">New message from %s</h2>
                  <table style="font-size:14px;border-collapse:collapse;margin-bottom:16px">
                    <tr><td style="padding:2px 12px 2px 0;color:#5b5562">From</td><td>%s</td></tr>
                    <tr><td style="padding:2px 12px 2px 0;color:#5b5562">Email</td><td><a href="mailto:%s">%s</a></td></tr>
                    <tr><td style="padding:2px 12px 2px 0;color:#5b5562">Sent</td><td>%s</td></tr>
                    <tr><td style="padding:2px 12px 2px 0;color:#5b5562">Ref</td><td>#%d</td></tr>
                  </table>
                  <div style="background:#F4EFE6;border-left:4px solid #FFD60A;padding:14px 16px;font-size:15px;line-height:1.5;white-space:pre-wrap">%s</div>
                  <p style="font-size:12px;color:#5b5562;margin-top:16px">Press Reply to answer %s directly.</p>
                </div>
                """.formatted(
                HtmlText.escape(name), HtmlText.escape(name), HtmlText.escape(email), HtmlText.escape(email),
                when, id, HtmlText.escape(message), HtmlText.escape(name));

        return new ResendClient.Email(from, to, email, subject, text, html);
    }

    /** Subjects must be one line: strip any line breaks a visitor typed into their name. */
    private static String oneLine(String s) {
        return s == null ? "" : s.replaceAll("[\\r\\n]+", " ").trim();
    }
}
