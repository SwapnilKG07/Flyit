package com.flyit.client;

import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.AirlineResponse;
import com.flyit.payload.response.SeatMapResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient("AIRLINE-CORE-SERVICE")
public interface AirlineClient {

    @GetMapping("/api/airline/admin")
    AirlineResponse getAirlineByOwner(@RequestHeader("X-User-Id") Long userId);

    @GetMapping("/api/airline/{id}")
    AirlineResponse getAirlineById(@PathVariable("id") Long id);

    @GetMapping("/api/aircrafts/{id}")
    AircraftResponse getAircraftById(@PathVariable("id") Long id);

    @GetMapping("/api/aircrafts/{id}/seat-map")
    SeatMapResponse getAircraftSeatMap(@PathVariable("id") Long id, @RequestHeader("X-User-Id") Long userId);
}
