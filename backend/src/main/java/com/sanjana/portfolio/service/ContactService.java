package com.sanjana.portfolio.service;

import com.sanjana.portfolio.dto.ContactRequest;
import com.sanjana.portfolio.dto.ContactResponse;
import com.sanjana.portfolio.exception.TooManyRequestsException;
import com.sanjana.portfolio.model.ContactMessage;
import com.sanjana.portfolio.repository.ContactMessageRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Service = the business logic layer.
 * The controller handles HTTP; the service decides what to actually do with the data:
 *
 *   1. Check the visitor isn't sending too many messages (rate limit)
 *   2. Save the message to the database (so nothing is ever lost)
 *   3. Email it to you, and a confirmation to the visitor
 *   4. Remember whether your email went out (email_sent column)
 */
@Service
public class ContactService {

    private static final Logger log = LoggerFactory.getLogger(ContactService.class);

    private final ContactMessageRepository repository;
    private final ContactNotifier notifier;
    private final RateLimiter rateLimiter;

    // Spring "injects" these automatically (constructor injection).
    public ContactService(ContactMessageRepository repository, ContactNotifier notifier, RateLimiter rateLimiter) {
        this.repository = repository;
        this.notifier = notifier;
        this.rateLimiter = rateLimiter;
    }

    public ContactResponse submit(ContactRequest request, String clientIp) {
        if (!rateLimiter.tryAcquire(clientIp)) {
            throw new TooManyRequestsException();
        }

        // Tidy the input, then save it first: even if email fails, the message is kept.
        ContactMessage saved = repository.save(new ContactMessage(
                request.name().trim(),
                request.email().trim().toLowerCase(),
                request.message().trim()
        ));
        log.info("New contact message saved with id={}", saved.getId()); // never log personal details

        boolean emailed = notifier.notifyOwnerAndVisitor(saved);
        if (emailed) {
            saved.markEmailSent();
            repository.save(saved);
        }

        return new ContactResponse(saved.getId(), "received", saved.getCreatedAt());
    }
}
