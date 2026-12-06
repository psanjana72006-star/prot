package com.sanjana.portfolio.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Entity = a Java class that maps to a database table.
 * Each ContactMessage object becomes one row in the "contact_messages" table.
 */
@Entity
@Table(name = "contact_messages")
public class ContactMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // MySQL AUTO_INCREMENT
    private Long id;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(nullable = false, length = 120)
    private String email;

    @Column(nullable = false, length = 2000)
    private String message;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /** true once the notification email reached Brevo successfully. */
    @Column(name = "email_sent", nullable = false)
    private boolean emailSent = false;

    /** JPA needs an empty constructor. */
    protected ContactMessage() {
    }

    public ContactMessage(String name, String email, String message) {
        this.name = name;
        this.email = email;
        this.message = message;
    }

    /** Runs automatically just before the row is inserted. */
    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
    }

    public void markEmailSent() {
        this.emailSent = true;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getMessage() { return message; }
    public Instant getCreatedAt() { return createdAt; }
    public boolean isEmailSent() { return emailSent; }
}
