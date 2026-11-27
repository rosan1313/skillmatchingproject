package com.csm.skillmatch.exception;

/** Thrown for business-rule violations caused by the request - mapped to HTTP 400. */
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) {
        super(message);
    }
}
