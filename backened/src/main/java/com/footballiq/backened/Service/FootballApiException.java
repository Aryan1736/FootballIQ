package com.footballiq.backened.Service;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class FootballApiException extends ResponseStatusException {

    public FootballApiException(HttpStatus status, String reason) {
        super(status, reason);
    }

    public FootballApiException(HttpStatus status, String reason, Throwable cause) {
        super(status, reason, cause);
    }
}
