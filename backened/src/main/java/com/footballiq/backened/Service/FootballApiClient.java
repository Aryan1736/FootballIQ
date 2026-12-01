package com.footballiq.backened.Service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.net.SocketTimeoutException;
import java.time.Duration;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class FootballApiClient {

    private static final Logger log = LoggerFactory.getLogger(FootballApiClient.class);

    private final RestTemplate restTemplate;
    private final String baseUrl;
    private final String apiKey;
    private final Duration defaultRateLimitCooldown;
    private final AtomicLong cooldownUntilEpochMs = new AtomicLong(0L);
    private final ConcurrentHashMap<String, CompletableFuture<String>> inFlightRequests = new ConcurrentHashMap<>();

    @Autowired
    public FootballApiClient(
            @Value("${football.api.base-url:https://api.football-data.org/v4}") String baseUrl,
            @Value("${football.api.key}") String apiKey,
            @Value("${football.api.connect-timeout:3s}") Duration connectTimeout,
            @Value("${football.api.read-timeout:8s}") Duration readTimeout,
            @Value("${football.api.rate-limit-cooldown:60s}") Duration defaultRateLimitCooldown
    ) {
        this(
                createRestTemplate(connectTimeout, readTimeout),
                baseUrl,
                apiKey,
                defaultRateLimitCooldown
        );
    }

    FootballApiClient(
            RestTemplate restTemplate,
            String baseUrl,
            String apiKey,
            Duration defaultRateLimitCooldown
    ) {
        this.restTemplate = restTemplate;
        this.baseUrl = normalizeBaseUrl(baseUrl);
        this.apiKey = apiKey;
        this.defaultRateLimitCooldown = defaultRateLimitCooldown;
    }

    private static RestTemplate createRestTemplate(Duration connectTimeout, Duration readTimeout) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout((int) Math.max(1L, connectTimeout.toMillis()));
        requestFactory.setReadTimeout((int) Math.max(1L, readTimeout.toMillis()));
        return new RestTemplate(requestFactory);
    }

    private static String normalizeBaseUrl(String rawBaseUrl) {
        if (rawBaseUrl == null || rawBaseUrl.isBlank()) {
            return "https://api.football-data.org/v4";
        }
        return rawBaseUrl.endsWith("/") ? rawBaseUrl.substring(0, rawBaseUrl.length() - 1) : rawBaseUrl;
    }

    private static String normalizePath(String path) {
        if (path == null || path.isBlank()) {
            throw new IllegalArgumentException("Football API path must not be blank");
        }
        return path.startsWith("/") ? path : "/" + path;
    }

    public String get(String path) {
        String normalizedPath = normalizePath(path);
        ensureNotInCooldown(normalizedPath);

        CompletableFuture<String> newFuture = new CompletableFuture<>();
        CompletableFuture<String> existingFuture = inFlightRequests.putIfAbsent(normalizedPath, newFuture);

        if (existingFuture != null) {
            return awaitInFlight(normalizedPath, existingFuture);
        }

        try {
            String body = executeGet(normalizedPath);
            newFuture.complete(body);
            return body;
        } catch (RuntimeException ex) {
            newFuture.completeExceptionally(ex);
            throw ex;
        } finally {
            inFlightRequests.remove(normalizedPath, newFuture);
        }
    }

    private String awaitInFlight(String path, CompletableFuture<String> future) {
        try {
            return future.get();
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new FootballApiException(HttpStatus.SERVICE_UNAVAILABLE, "Interrupted while waiting for football data", ex);
        } catch (ExecutionException ex) {
            Throwable cause = ex.getCause();
            if (cause instanceof FootballApiException apiException) {
                throw apiException;
            }
            if (cause instanceof RuntimeException runtimeException) {
                throw runtimeException;
            }
            log.warn("In-flight Football API request failed for {}: {}", path, cause != null ? cause.getMessage() : "unknown error");
            throw new FootballApiException(HttpStatus.BAD_GATEWAY, "Failed to retrieve football data", cause);
        }
    }

    private void ensureNotInCooldown(String path) {
        long now = System.currentTimeMillis();
        long cooldownUntil = cooldownUntilEpochMs.get();
        if (now < cooldownUntil) {
            long remainingSeconds = Math.max(1L, (cooldownUntil - now + 999L) / 1000L);
            log.warn("Skipping Football API call to {} during rate-limit cooldown ({}s remaining)", path, remainingSeconds);
            throw new FootballApiException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Football data rate limit cooldown active. Retry in " + remainingSeconds + "s."
            );
        }
    }

    private String executeGet(String path) {
        String url = baseUrl + path;
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Auth-Token", apiKey);
        HttpEntity<Void> entity = new HttpEntity<>(headers);

        try {
            ResponseEntity<String> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    entity,
                    String.class
            );
            return response.getBody();
        } catch (HttpClientErrorException.TooManyRequests ex) {
            long cooldownMs = resolveCooldownMillis(ex.getResponseHeaders());
            long targetCooldownUntil = System.currentTimeMillis() + cooldownMs;
            cooldownUntilEpochMs.accumulateAndGet(targetCooldownUntil, Math::max);
            log.warn("Football API rate limit hit (429) for {}; cooldown set for {}ms", path, cooldownMs);
            throw new FootballApiException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Football data provider rate limit exceeded. Please try again shortly.",
                    ex
            );
        } catch (HttpClientErrorException ex) {
            int statusCode = ex.getStatusCode().value();
            if (statusCode == 401 || statusCode == 403) {
                log.error("Football API authorization/access error ({}) for {}", statusCode, path);
                throw new FootballApiException(
                        HttpStatus.BAD_GATEWAY,
                        "Football data provider authorization or competition access error.",
                        ex
                );
            }
            if (statusCode == 404) {
                log.warn("Football API resource not found (404) for {}", path);
                throw new FootballApiException(
                        HttpStatus.NOT_FOUND,
                        "Requested football resource was not found.",
                        ex
                );
            }
            log.warn("Football API client error ({}) for {}", statusCode, path);
            throw new FootballApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Football data request failed with status " + statusCode + ".",
                    ex
            );
        } catch (HttpServerErrorException ex) {
            int statusCode = ex.getStatusCode().value();
            log.error("Football API server error ({}) for {}", statusCode, path);
            throw new FootballApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Football data provider is temporarily unavailable.",
                    ex
            );
        } catch (ResourceAccessException ex) {
            boolean isTimeout = ex.getCause() instanceof SocketTimeoutException
                    || (ex.getMessage() != null && ex.getMessage().toLowerCase().contains("timed out"));
            if (isTimeout) {
                log.warn("Football API request timed out for {}: {}", path, ex.getMessage());
                throw new FootballApiException(
                        HttpStatus.GATEWAY_TIMEOUT,
                        "Football data provider timed out.",
                        ex
                );
            }
            log.error("Football API network error for {}: {}", path, ex.getMessage());
            throw new FootballApiException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Unable to reach football data provider.",
                    ex
            );
        }
    }

    private long resolveCooldownMillis(HttpHeaders headers) {
        if (headers != null) {
            String retryAfter = headers.getFirst(HttpHeaders.RETRY_AFTER);
            if (retryAfter != null && !retryAfter.isBlank()) {
                String trimmed = retryAfter.trim();
                try {
                    long seconds = Long.parseLong(trimmed);
                    if (seconds > 0) {
                        return seconds * 1000L;
                    }
                } catch (NumberFormatException ignored) {
                    try {
                        long targetEpochMs = ZonedDateTime.parse(trimmed, DateTimeFormatter.RFC_1123_DATE_TIME)
                                .toInstant()
                                .toEpochMilli();
                        long delta = targetEpochMs - System.currentTimeMillis();
                        if (delta > 0) {
                            return delta;
                        }
                    } catch (Exception ignoredDate) {
                        // Fall back to default cooldown
                    }
                }
            }
        }
        return Math.max(1000L, defaultRateLimitCooldown.toMillis());
    }
}
