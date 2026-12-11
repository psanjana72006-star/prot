package com.sanjana.portfolio.email;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;


/**
 * Sends email through YOUR OWN Gmail account, using a small Google Apps Script
 * "web app" that you own (see backend/gmail-script/Code.gs).
 */
public class GmailScriptEmailSender implements EmailSender {

    // Google answers a web-app POST with a redirect to the real result page.
    // We follow it ourselves (as a GET), which is what Google expects.
    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .followRedirects(HttpClient.Redirect.NEVER)
            .build();
    private final ObjectMapper json = new ObjectMapper();

    private final String scriptUrl;
    private final String secret;
    private final String fromName;

    public GmailScriptEmailSender(String scriptUrl, String secret, String fromName) {
        this.scriptUrl = scriptUrl;
        this.secret = secret;
        this.fromName = fromName;
    }

    @Override
    public void send(EmailMessage message) {
        HttpRequest post = HttpRequest.newBuilder(URI.create(scriptUrl))
                .timeout(Duration.ofSeconds(30))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(toJson(message)))
                .build();

        HttpResponse<String> response = call(post);

        // Follow up to 3 redirects with GET (Google uses one).
        for (int hops = 0; hops < 3 && isRedirect(response.statusCode()); hops++) {
            Optional<String> location = response.headers().firstValue("Location");
            if (location.isEmpty()) {
                break;
            }
            HttpRequest get = HttpRequest.newBuilder(URI.create(scriptUrl).resolve(location.get()))
                    .timeout(Duration.ofSeconds(30))
                    .GET()
                    .build();
            response = call(get);
        }

        if (response.statusCode() / 100 != 2) {
            throw new EmailException("Gmail script returned HTTP " + response.statusCode()
                    + " (check APPS_SCRIPT_URL and that the script is deployed with access: Anyone)");
        }
        checkResult(response.body());
    }

    /** The script answers {"ok":true} or {"ok":false,"error":"..."}. */
    void checkResult(String body) {
        JsonNode result;
        try {
            result = json.readTree(body);
        } catch (JsonProcessingException e) {
            throw new EmailException("Gmail script did not answer with JSON (is APPS_SCRIPT_URL the /exec link?)");
        }
        if (result == null || !result.path("ok").asBoolean(false)) {
            String error = result == null ? "empty answer" : result.path("error").asText("unknown error");
            throw new EmailException("Gmail script refused to send: " + error);
        }
    }

    /** Builds the JSON body the script expects. */
    String toJson(EmailMessage m) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("secret", secret);
        body.put("to", m.toEmail());
        body.put("subject", m.subject());
        body.put("text", m.text());
        body.put("fromName", fromName);
        if (m.replyTo() != null && !m.replyTo().isBlank()) {
            body.put("replyTo", m.replyTo());
        }
        try {
            return json.writeValueAsString(body);
        } catch (JsonProcessingException e) {
            throw new EmailException("Could not build email JSON", e);
        }
    }

    private HttpResponse<String> call(HttpRequest request) {
        try {
            return http.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (IOException e) {
            throw new EmailException("Could not reach the Gmail script", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new EmailException("Interrupted while sending email", e);
        }
    }

    private static boolean isRedirect(int status) {
        return status == 301 || status == 302 || status == 303 || status == 307 || status == 308;
    }
}