package com.footballiq.backened.Service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.footballiq.backened.DTO.StandingDTO;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.RedisConnectionFailureException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.time.Duration;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class RedisCacheServiceTest {

    @Test
    void skipsRedisWhenDisabled() {
        StringRedisTemplate redisTemplate = mock(StringRedisTemplate.class);
        RedisCacheService service = new RedisCacheService(redisTemplate, false, 30, 30);

        assertFalse(service.isEnabled());
        assertTrue(service.get("footballiq:standings:PL", String.class).isEmpty());
        service.set("footballiq:standings:PL", "value");

        verify(redisTemplate, never()).opsForValue();
    }

    @Test
    @SuppressWarnings("unchecked")
    void serializesAndDeserializesListWithTypeReference() {
        StringRedisTemplate redisTemplate = mock(StringRedisTemplate.class);
        ValueOperations<String, String> valueOps = mock(ValueOperations.class);
        when(redisTemplate.opsForValue()).thenReturn(valueOps);

        RedisCacheService service = new RedisCacheService(redisTemplate, true, 30, 30);
        List<StandingDTO> standings = List.of(
                new StandingDTO(57, 1, "Arsenal FC", 70, "crest.png", 22, 4, 2, 60, 20, 40, 28)
        );

        String[] storedJson = new String[1];
        org.mockito.Mockito.doAnswer(inv -> {
            storedJson[0] = inv.getArgument(1);
            return null;
        }).when(valueOps).set(anyString(), anyString(), any(Duration.class));

        service.set("footballiq:standings:PL", standings, Duration.ofMinutes(30));

        when(valueOps.get("footballiq:standings:PL")).thenReturn(storedJson[0]);
        Optional<List<StandingDTO>> loaded = service.get(
                "footballiq:standings:PL",
                new TypeReference<List<StandingDTO>>() {}
        );

        assertTrue(loaded.isPresent());
        assertEquals(1, loaded.get().size());
        assertEquals("Arsenal FC", loaded.get().get(0).getTeamName());
    }

    @Test
    @SuppressWarnings("unchecked")
    void evictsMalformedJsonWithoutTriggeringBackoff() {
        StringRedisTemplate redisTemplate = mock(StringRedisTemplate.class);
        ValueOperations<String, String> valueOps = mock(ValueOperations.class);
        when(redisTemplate.opsForValue()).thenReturn(valueOps);
        when(valueOps.get("footballiq:standings:PL")).thenReturn("{not-valid-json");
        when(valueOps.get("footballiq:standings:PD")).thenReturn("[]");

        RedisCacheService service = new RedisCacheService(redisTemplate, true, 30, 30);

        Optional<List<StandingDTO>> malformed = service.get(
                "footballiq:standings:PL",
                new TypeReference<List<StandingDTO>>() {}
        );
        assertTrue(malformed.isEmpty());
        verify(redisTemplate, times(1)).delete("footballiq:standings:PL");

        // Next request to another key should still hit Redis (no backoff from bad JSON)
        Optional<List<StandingDTO>> valid = service.get(
                "footballiq:standings:PD",
                new TypeReference<List<StandingDTO>>() {}
        );
        assertTrue(valid.isPresent());
    }

    @Test
    @SuppressWarnings("unchecked")
    void backsOffAfterConnectionFailureAndFallsBackCleanly() {
        StringRedisTemplate redisTemplate = mock(StringRedisTemplate.class);
        ValueOperations<String, String> valueOps = mock(ValueOperations.class);
        when(redisTemplate.opsForValue()).thenReturn(valueOps);
        when(valueOps.get("footballiq:standings:PL"))
                .thenThrow(new RedisConnectionFailureException("Unable to connect"));

        RedisCacheService service = new RedisCacheService(redisTemplate, true, 30, 30);

        // First call fails and triggers 30s backoff
        assertTrue(service.get("footballiq:standings:PL", String.class).isEmpty());
        // Second call during backoff skips Redis completely
        assertTrue(service.get("footballiq:standings:PD", String.class).isEmpty());
        service.set("footballiq:standings:PL", "value");

        verify(valueOps, times(1)).get(anyString());
        verify(valueOps, never()).set(anyString(), anyString(), any(Duration.class));
    }
}
