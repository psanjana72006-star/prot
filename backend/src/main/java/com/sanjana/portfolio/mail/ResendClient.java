package com.sanjana.portfolio.mail;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

/**
 * Sends one email through Resend's HTTPS API (https://resend.com).
 *
 * Why HTTPS and not Gmail SMTP? Free hosting plans (Render free, Railway Hobby…)
 * block the SMTP ports 25/465/587 to stop spam, but normal HTTPS (port 443) works.
 *
 * Uses only Java's built-in HttpClient, so there is no extra library to install.
 * This class has no Spring code in it, which also makes it easy to test.
 */
public class ResendClient {

    public static final URI DEFAULT_ENDPOINT = URI.create("https://api.resend.com/emails");

    /** Everything needed for one email. replyTo is the visitor's address, so you can just press "Reply". */
    public record Email(String from, String to, String replyTo, String subject, String text, String html) {
    }

    /** Thrown when the email could not be sent (bad API key, quota reached, network down…). */
    public static class EmailSendException extends Exception {
        public EmailSendException(String message) {
            super(message);
        }

        public EmailSendException(String message, Throwable cause) {
            super(message, cause);
        }
    }

    private final String apiKey;
    private final URI endpoint;
    private final HttpClient http;

    public ResendClient(String apiKey) {
        this(apiKey, DEFAULT_ENDPOINT,
                HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build());
    }

    /** Lets tests point the client at a fake server. */
    public ResendClient(String apiKey, URI endpoint, HttpClient http) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalArgumentException("Resend API key is missing");
        }
        this.apiKey = apiKey.trim();
        this.endpoint = endpoint;
        this.http = http;
    }

    /**
     * Sends the email. Returns Resend's JSON reply (it contains the email id) on success.
     */
    public String send(Email email) throws EmailSendException {
        HttpRequest request = HttpRequest.newBuilder(endpoint)
                .timeout(Duration.ofSeconds(20))
                .header("Authorization", "Bearer " + apiKey)
                .header("Content-Type", "application/json")
                .header("User-Agent", "sanjana-portfolio/1.0")
                .POST(HttpRequest.BodyPublishers.ofString(toJson(email), StandardCharsets.UTF_8))
                .build();

        HttpResponse<String> response;
        try {
            response = http.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        } catch (IOException e) {
            throw new EmailSendException("Could not reach Resend: " + e.getMessage(), e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new EmailSendException("Interrupted while sending email", e);
        }

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            // e.g. 401 wrong key, 403 sending to an address that isn't yours, 429 daily quota reached
            throw new EmailSendException("Resend answered HTTP " + response.statusCode() + ": " + response.body());
        }
        return response.body();
    }

    /** Builds the JSON body Resend expects. */
    static String toJson(Email e) {
        StringBuilder json = new StringBuilder(256);
        json.append('{')
                .append("\"from\":").append(JsonText.quote(e.from())).append(',')
                .append("\"to\":[").append(JsonText.quote(e.to())).append("],")
                .append("\"subject\":").append(JsonText.quote(e.subject())).append(',')
                .append("\"text\":").append(JsonText.quote(e.text())).append(',')
                .append("\"html\":").append(JsonText.quote(e.html()));
        if (e.replyTo() != null && !e.replyTo().isBlank()) {
            json.append(",\"reply_to\":").append(JsonText.quote(e.replyTo()));
        }
        return json.append('}').toString();
    }
}
