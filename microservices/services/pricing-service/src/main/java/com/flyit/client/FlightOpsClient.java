package com.flyit.client;

import com.flyit.payload.response.FlightInstanceResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient("FLIGHT-OPS-SERVICE")
public interface FlightOpsClient {
    @GetMapping("/api/flight-instance/{id}")
    FlightInstanceResponse getFlightInstanceById(
            @PathVariable("id") Long id,
            @RequestHeader(name = "X-User-Id", required = false) Long userId
    );
}