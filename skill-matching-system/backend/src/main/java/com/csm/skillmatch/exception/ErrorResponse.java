package com.csm.skillmatch.exception;

import java.time.LocalDateTime;
import java.util.List;

/** Uniform error body returned by every failing API call. */
public record ErrorResponse(
        LocalDateTime timestamp,
        int status,
        String error,
        String message,
        String path,
        List<String> details) {
}
