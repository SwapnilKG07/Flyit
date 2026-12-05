package com.flyit.client;

import com.flyit.payload.response.FlightInstanceResponse;
import com.flyit.payload.response.FlightSeatResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient("FLIGHT-OPS-SERVICE")
public interface FlightOpsClient {
    @GetMapping("/api/flight-instance/{id}")
    FlightInstanceResponse getFlightInstanceById(
            @PathVariable("id") Long id,
            @RequestHeader(name = "X-User-Id", required = false) Long userId
    );

    @PutMapping("/api/flight-instance/{id}/deduct-seats")
    void deductSeats(@PathVariable("id") Long id, @RequestParam("count") int count);

    @PutMapping("/api/seats/{id}/reserve")
    FlightSeatResponse reserveSeat(@PathVariable("id") Long id);

    @PutMapping("/api/seats/{id}/release")
    FlightSeatResponse releaseSeat(@PathVariable("id") Long id);
}
