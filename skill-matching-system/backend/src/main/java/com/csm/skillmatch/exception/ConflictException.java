package com.csm.skillmatch.exception;

/** Thrown for duplicates and allocation conflicts - mapped to HTTP 409. */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
