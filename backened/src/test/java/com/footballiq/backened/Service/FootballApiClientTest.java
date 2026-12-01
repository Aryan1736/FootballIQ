package com.footballiq.backened.Service;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.net.SocketTimeoutException;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class FootballApiClientTest {

    @Test
    void sendsAuthHeaderAndReturnsBody() {
        RestTemplate restTemplate = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.createServer(restTemplate);
        server.expect(requestTo("https://api.football-data.org/v4/competitions/PL/standings"))
                .andExpect(method(HttpMethod.GET))
                .andExpect(header("X-Auth-Token", "secret-test-key"))
                .andRespond(withSuccess("{\"standings\":[]}", MediaType.APPLICATION_JSON));

        FootballApiClient client = new FootballApiClient(
                restTemplate,
                "https://api.football-data.org/v4/",
                "secret-test-key",
                Duration.ofSeconds(60)
        );

        String body = client.get("/competitions/PL/standings");
        assertEquals("{\"standings\":[]}", body);
        server.verify();
    }

    @Test
    void activatesCooldownOn429AndBlocksSubsequentRequests() {
        RestTemplate restTemplate = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.createServer(restTemplate);

        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.RETRY_AFTER, "30");

        server.expect(requestTo("https://api.football-data.org/v4/competitions/PL/standings"))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS).headers(headers));

        FootballApiClient client = new FootballApiClient(
                restTemplate,
                "https://api.football-data.org/v4",
                "secret-test-key",
                Duration.ofSeconds(60)
        );

        FootballApiException first = assertThrows(
                FootballApiException.class,
                () -> client.get("/competitions/PL/standings")
        );
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, first.getStatusCode());

        // Second call to a different endpoint must be blocked by cooldown without hitting server
        FootballApiException second = assertThrows(
                FootballApiException.class,
                () -> client.get("/competitions/PD/standings")
        );
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, second.getStatusCode());
        server.verify();
    }

    @Test
    void deduplicatesConcurrentIdenticalRequestsAndCleansUpAfter() throws Exception {
        RestTemplate restTemplate = mock(RestTemplate.class);
        AtomicInteger callCount = new AtomicInteger(0);
        CountDownLatch entered = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);

        when(restTemplate.exchange(
                eq("https://api.football-data.org/v4/competitions/PL/standings"),
                eq(HttpMethod.GET),
                any(),
                eq(String.class)
        )).thenAnswer(invocation -> {
            callCount.incrementAndGet();
            entered.countDown();
            release.await();
            return org.springframework.http.ResponseEntity.ok("{\"ok\":true}");
        });

        FootballApiClient client = new FootballApiClient(
                restTemplate,
                "https://api.football-data.org/v4",
                "secret-test-key",
                Duration.ofSeconds(60)
        );

        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            Callable<String> task = () -> client.get("/competitions/PL/standings");
            Future<String> f1 = pool.submit(task);
            entered.await();
            Future<String> f2 = pool.submit(task);
            Thread.sleep(50);
            release.countDown();

            assertEquals(List.of("{\"ok\":true}", "{\"ok\":true}"), List.of(f1.get(), f2.get()));
            assertEquals(1, callCount.get());
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void mapsUpstreamErrorsAndCleansUpInFlightEntry() {
        RestTemplate restTemplate = new RestTemplate();
        MockRestServiceServer server = MockRestServiceServer.createServer(restTemplate);

        server.expect(requestTo("https://api.football-data.org/v4/persons/999"))
                .andRespond(withStatus(HttpStatus.NOT_FOUND));
        server.expect(requestTo("https://api.football-data.org/v4/persons/999"))
                .andRespond(withSuccess("{\"id\":999}", MediaType.APPLICATION_JSON));

        FootballApiClient client = new FootballApiClient(
                restTemplate,
                "https://api.football-data.org/v4",
                "secret-test-key",
                Duration.ofSeconds(60)
        );

        FootballApiException notFound = assertThrows(
                FootballApiException.class,
                () -> client.get("/persons/999")
        );
        assertEquals(HttpStatus.NOT_FOUND, notFound.getStatusCode());

        // Subsequent request succeeds because failed in-flight entry was removed
        assertEquals("{\"id\":999}", client.get("/persons/999"));
        server.verify();
    }

    @Test
    void mapsTimeoutToGatewayTimeout() {
        RestTemplate restTemplate = mock(RestTemplate.class);
        when(restTemplate.exchange(
                eq("https://api.football-data.org/v4/teams/57"),
                eq(HttpMethod.GET),
                any(),
                eq(String.class)
        )).thenThrow(new ResourceAccessException("Read timed out", new SocketTimeoutException("Read timed out")));

        FootballApiClient client = new FootballApiClient(
                restTemplate,
                "https://api.football-data.org/v4",
                "secret-test-key",
                Duration.ofSeconds(60)
        );

        FootballApiException ex = assertThrows(
                FootballApiException.class,
                () -> client.get("/teams/57")
        );
        assertEquals(HttpStatus.GATEWAY_TIMEOUT, ex.getStatusCode());
    }
}
