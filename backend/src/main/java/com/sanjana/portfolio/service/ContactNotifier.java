package com.sanjana.portfolio.service;

import com.sanjana.portfolio.email.EmailMessage;
import com.sanjana.portfolio.email.EmailSender;
import com.sanjana.portfolio.model.ContactMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

/**
 * Writes and sends the emails for a new contact message:
 *
 *  1. To YOU (MAIL_TO): the full message. "Reply" in your inbox goes straight to the visitor.
 *  2. To the VISITOR (optional, MAIL_SEND_CONFIRMATION=true): a short "I got your message" note.
 *     It deliberately does NOT repeat what they typed, so nobody can use your site
 *     to send their own text to a stranger's inbox.
 */
@Service
public class ContactNotifier {

    private static final Logger log = LoggerFactory.getLogger(ContactNotifier.class);
    private static final DateTimeFormatter WHEN =
            DateTimeFormatter.ofPattern("d MMM yyyy, h:mm a").withZone(ZoneId.of("Asia/Kolkata"));

    private final EmailSender sender;
    private final String ownerEmail;
    private final String ownerName;
    private final boolean sendConfirmation;

    public ContactNotifier(EmailSender sender,
                           @Value("${app.mail.to}") String ownerEmail,
                           @Value("${app.mail.owner-name}") String ownerName,
                           @Value("${app.mail.send-confirmation}") boolean sendConfirmation) {
        this.sender = sender;
        this.ownerEmail = ownerEmail;
        this.ownerName = ownerName;
        this.sendConfirmation = sendConfirmation;
    }

    /**
     * Sends the notification to you (required) and the confirmation to the visitor (optional).
     * @return true if YOUR notification was sent successfully
     */
    public boolean notifyOwnerAndVisitor(ContactMessage m) {
        String name = oneLine(m.getName());
        boolean ownerNotified = false;
        try {
            sender.send(new EmailMessage(
                    ownerEmail, ownerName,
                    m.getEmail(), name,
                    "New portfolio message from " + name,
                    """
                    You have a new message from your portfolio.

                    From:     %s
                    Email:    %s
                    Received: %s (IST)

                    ---------------------------------------
                    %s
                    ---------------------------------------

                    Press Reply to answer %s directly.
                    """.formatted(name, m.getEmail(), WHEN.format(m.getCreatedAt()),
                            m.getMessage(), name)
            ));
            ownerNotified = true;
                        log.info("Emailed contact message id={} to owner", m.getId());
        } catch (RuntimeException e) {
            // The message is already safe in the database, so we log and carry on.
            log.error("Could not email contact message id={} to owner: {}", m.getId(), e.getMessage());
        }

        if (sendConfirmation) {
            try {
                sender.send(new EmailMessage(
                        m.getEmail(), null,
                        ownerEmail, ownerName,
                        "Thanks for your message",
                        """
                        Hi,

                        Thank you for writing to me through my portfolio. Your message reached me,
                        and I'll reply to this email address as soon as I can.

                        Warm regards,
                        %s
                        """.formatted(ownerName)
                ));
            } catch (RuntimeException e) {
                log.warn("Could not send confirmation for contact message id={}: {}", m.getId(), e.getMessage());
            }
        }
        return ownerNotified;
    }

    /** Subject lines must be one line: remove any line breaks a visitor typed. */
    private static String oneLine(String s) {
        return s.replaceAll("[\\r\\n]+", " ").trim();
    }
}
