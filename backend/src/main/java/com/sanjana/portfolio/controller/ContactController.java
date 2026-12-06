package com.sanjana.portfolio.controller;

import com.sanjana.portfolio.dto.ContactRequest;
import com.sanjana.portfolio.dto.ContactResponse;
import com.sanjana.portfolio.service.ContactService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Controller = the layer that receives HTTP requests and returns HTTP responses.
 *
 *   POST /api/contact  -> validate, save and email a contact message (201 Created)
 *   GET  /api/health   -> quick "is the server up?" check (200 OK); also wakes a sleeping free server
 */
@RestController
@RequestMapping("/api")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    /**
     * @Valid triggers the rules written in ContactRequest.
     * If any rule fails, GlobalExceptionHandler turns it into a clean 400 response,
     * so this method only runs with valid data.
     */
    @PostMapping("/contact")
    public ResponseEntity<ContactResponse> submit(@Valid @RequestBody ContactRequest request,
                                                  HttpServletRequest http) {
        ContactResponse response = contactService.submit(request, clientIp(http));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    /**
     * The visitor's IP address. Hosting platforms like Render put a proxy in front of
     * the app and add the real address to the end of the X-Forwarded-For header.
     * We take the LAST entry: earlier entries can be faked by whoever sends the request.
     */
    private static String clientIp(HttpServletRequest http) {
        String forwarded = http.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            String[] parts = forwarded.split(",");
            return parts[parts.length - 1].trim();
        }
        return http.getRemoteAddr();
    }
}
