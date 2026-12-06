package com.sanjana.portfolio.controller;

import com.sanjana.portfolio.email.EmailException;
import com.sanjana.portfolio.email.EmailMessage;
import com.sanjana.portfolio.email.EmailSender;
import com.sanjana.portfolio.repository.ContactMessageRepository;
import com.sanjana.portfolio.service.RateLimiter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Automated tests for the contact API. Run with:  mvn test
 * They use the "dev" profile (H2 in-memory database), so MySQL isn't needed,
 * and a fake EmailSender (@MockitoBean), so no real emails are sent.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class ContactControllerTest {

    private static final String VALID_BODY = """
            {"name":"  Asha ","email":"Asha@Example.com",
             "message":"Loved your currency detection project!","website":""}
            """;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ContactMessageRepository repository;

    @Autowired
    private RateLimiter rateLimiter;

    @MockitoBean
    private EmailSender emailSender;

    @BeforeEach
    void clean() {
        repository.deleteAll();
        rateLimiter.reset();
    }

    private org.springframework.test.web.servlet.ResultActions postContact(String body) throws Exception {
        return mvc.perform(post("/api/contact").contentType(MediaType.APPLICATION_JSON).content(body));
    }

    @Test
    void validMessageIsSavedEmailedToOwnerAndConfirmedToVisitor() throws Exception {
        postContact(VALID_BODY)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.status").value("received"));

        // Saved and tidied
        assertThat(repository.count()).isEqualTo(1);
        var saved = repository.findAll().get(0);
        assertThat(saved.getName()).isEqualTo("Asha");
        assertThat(saved.getEmail()).isEqualTo("asha@example.com");
        assertThat(saved.isEmailSent()).isTrue();

        // Two emails: first to the owner, then the confirmation to the visitor
        ArgumentCaptor<EmailMessage> captor = ArgumentCaptor.forClass(EmailMessage.class);
        verify(emailSender, times(2)).send(captor.capture());
        List<EmailMessage> sent = captor.getAllValues();

        EmailMessage toOwner = sent.get(0);
        assertThat(toOwner.toEmail()).isEqualTo("scpsanjana@gmail.com");
        assertThat(toOwner.replyTo()).isEqualTo("asha@example.com");
        assertThat(toOwner.subject()).contains("Asha");
        assertThat(toOwner.text()).contains("Loved your currency detection project!");

        EmailMessage toVisitor = sent.get(1);
        assertThat(toVisitor.toEmail()).isEqualTo("asha@example.com");
        assertThat(toVisitor.text()).doesNotContain("Loved your currency detection project!");
    }

    @Test
    void emailFailureStillSavesMessageAndReturns201() throws Exception {
        doThrow(new EmailException("Brevo is down")).when(emailSender).send(any());

        postContact(VALID_BODY).andExpect(status().isCreated());

        assertThat(repository.count()).isEqualTo(1);
        assertThat(repository.findAll().get(0).isEmailSent()).isFalse();
    }

    @Test
    void invalidFieldsReturn400WithMessagesPerFieldAndSendNothing() throws Exception {
        postContact("""
                {"name":"","email":"not-an-email","message":"short"}
                """)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.message").exists());

        assertThat(repository.count()).isZero();
        verify(emailSender, never()).send(any());
    }

    @Test
    void honeypotFilledIsRejected() throws Exception {
        postContact("""
                {"name":"Bot","email":"bot@spam.com",
                 "message":"Buy cheap things now!!!","website":"http://spam.example"}
                """)
                .andExpect(status().isBadRequest());

        assertThat(repository.count()).isZero();
        verify(emailSender, never()).send(any());
    }

    @Test
    void sixthMessageFromSameIpWithinWindowIsRejectedWith429() throws Exception {
        for (int i = 0; i < 5; i++) {
            postContact(VALID_BODY).andExpect(status().isCreated());
        }
        postContact(VALID_BODY)
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.status").value(429));

        assertThat(repository.count()).isEqualTo(5);
    }

    @Test
    void malformedJsonReturns400() throws Exception {
        postContact("{not json")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void healthEndpointWorks() throws Exception {
        mvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));
    }

    @Test
    void corsAllowsReactDevServer() throws Exception {
        mvc.perform(options("/api/contact")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }

    @Test
    void corsBlocksUnknownOrigin() throws Exception {
        mvc.perform(options("/api/contact")
                        .header("Origin", "http://evil.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }
}
