package com.sanjana.portfolio.exception;

/** Thrown when a visitor sends too many messages too quickly. Turned into HTTP 429. */
public class TooManyRequestsException extends RuntimeException {

    public TooManyRequestsException() {
        super("Too many messages. Please wait a few minutes and try again.");
    }
}
