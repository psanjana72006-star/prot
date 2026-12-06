package com.sanjana.portfolio.email;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Sends email through Brevo's transactional email API over HTTPS (port 443).
 *
 * Why an HTTPS API instead of Gmail SMTP?
 * Free hosting plans (Render free, Railway hobby) block the SMTP ports 25/465/587,
 * so SMTP works on your laptop but silently fails once deployed. HTTPS is never blocked.
 *
 * Uses Java's built-in HttpClient, so no extra library is needed.
 * API reference: POST https://api.brevo.com/v3/smtp/email
 */
public class BrevoEmailSender implements EmailSender {

    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();
    private final ObjectMapper json = new ObjectMapper();

    private final String apiUrl;
    private final String apiKey;
    private final String fromEmail;
    private final String fromName;

    public BrevoEmailSender(String apiUrl, String apiKey, String fromEmail, String fromName) {
        this.apiUrl = apiUrl;
        this.apiKey = apiKey;
        this.fromEmail = fromEmail;
        this.fromName = fromName;
    }

    @Override
    public void send(EmailMessage message) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(apiUrl))
                .timeout(Duration.ofSeconds(15))
                .header("api-key", apiKey)
                .header("Content-Type", "application/json")
                .header("Accept", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(toJson(message)))
                .build();

        HttpResponse<String> response;
        try {
            response = http.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (IOException e) {
            throw new EmailException("Could not reach Brevo", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new EmailException("Interrupted while sending email", e);
        }

        if (response.statusCode() / 100 != 2) {
            // Brevo explains the problem in the body, e.g. "sender not valid" or "Key not found"
            throw new EmailException("Brevo returned HTTP " + response.statusCode() + ": " + response.body());
        }
    }

    /** Builds the JSON body Brevo expects. Package-private so the unit test can check it. */
    String toJson(EmailMessage m) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("sender", Map.of("name", fromName, "email", fromEmail));
        body.put("to", List.of(person(m.toEmail(), m.toName())));
        if (m.replyTo() != null && !m.replyTo().isBlank()) {
            body.put("replyTo", person(m.replyTo(), m.replyToName()));
        }
        body.put("subject", m.subject());
        body.put("textContent", m.text());
        try {
            return json.writeValueAsString(body);
        } catch (JsonProcessingException e) {
            throw new EmailException("Could not build email JSON", e);
        }
    }

    private static Map<String, String> person(String email, String name) {
        Map<String, String> p = new LinkedHashMap<>();
        p.put("email", email);
        if (name != null && !name.isBlank()) {
            p.put("name", name);
        }
        return p;
    }
}
