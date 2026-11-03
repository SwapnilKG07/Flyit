package com.flyit.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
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
     * Releases the temporary hold (called after payment succeeds and MySQL lock is secured, or if checkout is manually aborted).
     */
    public void releaseTemporaryHold(Long flightInstanceId, Long seatId) {
        String key = "seat_lock:" + flightInstanceId + ":" + seatId;
        redisTemplate.delete(key);
    }
}
