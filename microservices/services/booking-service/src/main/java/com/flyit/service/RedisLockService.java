package com.flyit.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
@Slf4j
public class RedisLockService {

    private final StringRedisTemplate redisTemplate;

    /**
     * Attempts to acquire a temporary 10-minute hold on a seat.
     * Uses Redis SETNX (set if not exists) to ensure atomic locking.
     */
    public boolean acquireTemporaryHold(Long flightInstanceId, Long seatId, String userId) {
        String key = "seat_lock:" + flightInstanceId + ":" + seatId;
        // setIfAbsent is the Redis SETNX command. It returns true if the key was created, false if it already exists.
        Boolean acquired = redisTemplate.opsForValue().setIfAbsent(key, userId, Duration.ofMinutes(10));
        if (Boolean.TRUE.equals(acquired)) {
            return true;
        }
        // If already held by the current user, refresh the 10-minute hold
        String currentHolder = redisTemplate.opsForValue().get(key);
        if (userId != null && userId.equals(currentHolder)) {
            redisTemplate.expire(key, Duration.ofMinutes(10));
            return true;
        }
        return false;
    }

    /**
     * Authenticated release: Releases the temporary hold only if held by the requesting user.
     */
    public boolean releaseTemporaryHold(Long flightInstanceId, Long seatId, String userId) {
        String key = "seat_lock:" + flightInstanceId + ":" + seatId;
        String currentHolder = redisTemplate.opsForValue().get(key);
        if (currentHolder == null) {
            return true; // Already expired or released
        }
        if (userId != null && userId.equals(currentHolder)) {
            Boolean deleted = redisTemplate.delete(key);
            return Boolean.TRUE.equals(deleted);
        }
        log.warn("Unauthorized attempt to release seat hold on key {} by user {}. Current holder is {}",
                key, userId, currentHolder);
        return false;
    }

    /**
     * Internal force release (called after MySQL lock is secured upon confirmation).
     */
    public void forceReleaseTemporaryHold(Long flightInstanceId, Long seatId) {
        String key = "seat_lock:" + flightInstanceId + ":" + seatId;
        redisTemplate.delete(key);
    }
    /**
     * Retrieves all active seat IDs currently held for a flight instance.
     */
    public java.util.Set<Long> getHeldSeatIdsForFlight(Long flightInstanceId) {
        String pattern = "seat_lock:" + flightInstanceId + ":*";
        java.util.Set<String> keys = redisTemplate.keys(pattern);
        if (keys == null || keys.isEmpty()) {
            return java.util.Collections.emptySet();
        }
        java.util.Set<Long> heldSeats = new java.util.HashSet<>();
        for (String k : keys) {
            try {
                String[] parts = k.split(":");
                if (parts.length >= 3) {
                    heldSeats.add(Long.parseLong(parts[2]));
                }
            } catch (Exception e) {
                // Ignore
            }
        }
        return heldSeats;
    }
}
