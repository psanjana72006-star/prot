package com.sanjana.portfolio.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * DTO = Data Transfer Object: the exact shape of JSON the frontend sends.
 *
 * Example body for POST /api/contact:
 * { "name": "Asha", "email": "asha@example.com", "message": "Hi Sanjana!", "website": "" }
 *
 * The annotations are the server-side validation rules. Never trust the browser:
 * anyone can send a request without using your form, so the server checks again.
 *
 * "website" is a honeypot: the field is hidden in the form, so real people leave
 * it empty, but spam bots fill in every field they find.
 */
public record ContactRequest(

        @NotBlank(message = "Please tell me your name.")
        @Size(max = 80, message = "Name must be 80 characters or fewer.")
        String name,

        @NotBlank(message = "Please add your email so I can reply.")
        @Email(message = "That email address doesn't look right.")
        @Size(max = 120, message = "Email must be 120 characters or fewer.")
        String email,

        @NotBlank(message = "Your message is empty.")
        @Size(min = 10, max = 2000, message = "Message must be between 10 and 2000 characters.")
        String message,

        // Honeypot: must stay empty. Not shown to real visitors.
        @Size(max = 0, message = "Invalid submission.")
        String website
) {
}
