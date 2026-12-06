package com.sanjana.portfolio.email;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Tests BrevoEmailSender against a tiny fake "Brevo" server running on this computer,
 * so we can check exactly what would be sent without a real API key.
 */
class BrevoEmailSenderTest {

    private HttpServer fakeBrevo;
    private final AtomicReference<String> receivedBody = new AtomicReference<>();
    private final AtomicReference<String> receivedKey = new AtomicReference<>();
    private volatile int replyStatus = 201;

    @BeforeEach
    void startFakeBrevo() throws IOException {
        fakeBrevo = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        fakeBrevo.createContext("/v3/smtp/email", exchange -> {
            receivedKey.set(exchange.getRequestHeaders().getFirst("api-key"));
            receivedBody.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            byte[] reply = "{\"messageId\":\"<test@brevo>\"}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(replyStatus, reply.length);
            try (OutputStream out = exchange.getResponseBody()) {
                out.write(reply);
            }
        });
        fakeBrevo.start();
    }

    @AfterEach
    void stopFakeBrevo() {
        fakeBrevo.stop(0);
    }

    private BrevoEmailSender sender() {
        String url = "http://127.0.0.1:" + fakeBrevo.getAddress().getPort() + "/v3/smtp/email";
        return new BrevoEmailSender(url, "test-key", "scpsanjana@gmail.com", "Sanjana's Portfolio");
    }

    @Test
    void sendsTheRightJsonAndApiKey() throws Exception {
        sender().send(new EmailMessage(
                "scpsanjana@gmail.com", "P Sanjana",
                "asha@example.com", "Asha",
                "New portfolio message from Asha",
                "Hello <b>not html</b>"));

        assertThat(receivedKey.get()).isEqualTo("test-key");
        JsonNode body = new ObjectMapper().readTree(receivedBody.get());
        assertThat(body.at("/sender/email").asText()).isEqualTo("scpsanjana@gmail.com");
        assertThat(body.at("/to/0/email").asText()).isEqualTo("scpsanjana@gmail.com");
        assertThat(body.at("/replyTo/email").asText()).isEqualTo("asha@example.com");
        assertThat(body.at("/subject").asText()).isEqualTo("New portfolio message from Asha");
        // Sent as plain text, never as HTML
        assertThat(body.at("/textContent").asText()).isEqualTo("Hello <b>not html</b>");
        assertThat(body.has("htmlContent")).isFalse();
    }

    @Test
    void brevoErrorBecomesEmailException() {
        replyStatus = 401;
        assertThatThrownBy(() -> sender().send(new EmailMessage(
                "a@b.com", null, null, null, "s", "t")))
                .isInstanceOf(EmailException.class)
                .hasMessageContaining("401");
    }
}
