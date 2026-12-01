package com.footballiq.backened.Service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class RedisCacheService {

    private static final Logger log = LoggerFactory.getLogger(RedisCacheService.class);

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final boolean enabled;
    private final Duration defaultTtl;
    private final long failureBackoffMs;
    private final AtomicLong backoffUntilEpochMs = new AtomicLong(0L);

    @Autowired
    public RedisCacheService(
            StringRedisTemplate redisTemplate,
            @Value("${app.redis-cache.enabled:false}") boolean enabled,
            @Value("${app.redis-cache.ttl-minutes:30}") long ttlMinutes,
            @Value("${app.redis-cache.failure-backoff-seconds:30}") long failureBackoffSeconds
    ) {
        this.redisTemplate = redisTemplate;
        this.objectMapper = new ObjectMapper();
        this.enabled = enabled;
        this.defaultTtl = Duration.ofMinutes(Math.max(1L, ttlMinutes));
        this.failureBackoffMs = Math.max(0L, failureBackoffSeconds) * 1000L;
    }

    public boolean isEnabled() {
        return enabled && redisTemplate != null;
    }

    public <T> Optional<T> get(String key, TypeReference<T> typeReference) {
        if (!canAttemptRedis(key)) {
            return Optional.empty();
        }

        try {
            String cachedValue = redisTemplate.opsForValue().get(key);
            if (cachedValue == null || cachedValue.isBlank()) {
                return Optional.empty();
            }
            return Optional.of(objectMapper.readValue(cachedValue, typeReference));
        } catch (JsonProcessingException e) {
            handleDeserializationFailure(key, e);
            return Optional.empty();
        } catch (Exception e) {
            handleRedisFailure("read", key, e);
            return Optional.empty();
        }
    }

    public <T> Optional<T> get(String key, Class<T> type) {
        if (!canAttemptRedis(key)) {
            return Optional.empty();
        }

        try {
            String cachedValue = redisTemplate.opsForValue().get(key);
            if (cachedValue == null || cachedValue.isBlank()) {
                return Optional.empty();
            }
            return Optional.of(objectMapper.readValue(cachedValue, type));
        } catch (JsonProcessingException e) {
            handleDeserializationFailure(key, e);
            return Optional.empty();
        } catch (Exception e) {
            handleRedisFailure("read", key, e);
            return Optional.empty();
        }
    }

    public void set(String key, Object value) {
        set(key, value, defaultTtl);
    }

    public void set(String key, Object value, Duration ttl) {
        if (!canAttemptRedis(key) || value == null || ttl == null || ttl.isZero() || ttl.isNegative()) {
            return;
        }

        try {
            String json = objectMapper.writeValueAsString(value);
            redisTemplate.opsForValue().set(key, json, ttl);
        } catch (JsonProcessingException e) {
            log.warn("Redis cache serialization failed for key {}: {}", key, e.getMessage());
        } catch (Exception e) {
            handleRedisFailure("write", key, e);
        }
    }

    private boolean canAttemptRedis(String key) {
        if (!isEnabled() || key == null || key.isBlank()) {
            return false;
        }
        return System.currentTimeMillis() >= backoffUntilEpochMs.get();
    }

    private void handleDeserializationFailure(String key, JsonProcessingException e) {
        log.warn("Redis cache entry for key {} is malformed and will be evicted: {}", key, e.getMessage());
        try {
            redisTemplate.delete(key);
        } catch (Exception deleteEx) {
            handleRedisFailure("evict", key, deleteEx);
        }
    }

    private void handleRedisFailure(String operation, String key, Exception e) {
        long now = System.currentTimeMillis();
        long nextBackoffUntil = now + failureBackoffMs;
        long previousBackoffUntil = backoffUntilEpochMs.getAndSet(nextBackoffUntil);
        if (now >= previousBackoffUntil) {
            log.warn(
                    "Redis cache {} failed for key {} ({}); backing off Redis calls for {}s",
                    operation,
                    key,
                    e.getMessage(),
                    failureBackoffMs / 1000L
            );
        }
    }
}
