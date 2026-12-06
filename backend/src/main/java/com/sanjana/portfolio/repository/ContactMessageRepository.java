package com.sanjana.portfolio.repository;

import com.sanjana.portfolio.model.ContactMessage;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository = the layer that talks to the database.
 * By extending JpaRepository, Spring writes save(), findById(), findAll(), count()...
 * for us automatically. No SQL needed for the basics.
 */
public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {
}
