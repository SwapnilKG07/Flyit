package com.flyit.controller;

import com.flyit.enums.FlightStatus;
import com.flyit.payload.request.FlightRequest;
import com.flyit.payload.response.ApiResponse;
import com.flyit.payload.response.FlightResponse;
import com.flyit.service.FlightService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/flights")
@RequiredArgsConstructor
public class FlightController {
    private final FlightService flightService;

    @PostMapping
    public ResponseEntity<FlightResponse>createFlight(
            @Valid @RequestBody FlightRequest flightRequest,
            @RequestHeader("X-User-Id") Long userId
    ) throws Exception {
        return ResponseEntity.status(HttpStatus.CREATED).body(flightService.createFlight(flightRequest,userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FlightResponse>getFlightById(@PathVariable("id") Long id, @RequestHeader("X-User-Id") Long userId) throws Exception {
        return ResponseEntity.ok(flightService.getFlightById(id,userId));
    }

    @GetMapping("/airline")
    public ResponseEntity<Page<FlightResponse>>getFlightsByAirline(
            @RequestParam(name = "departureAirportId", required = false) Long departureAirportId,
            @RequestParam(name = "arrivalAirportId", required = false) Long arrivalAirportId,
            @RequestHeader("X-User-Id") Long userId,
            Pageable pageable
    ) throws Exception {
        return ResponseEntity.ok(flightService.getFlightsByAirline(userId,departureAirportId,arrivalAirportId,pageable));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FlightResponse>updateFlight(
            @PathVariable("id") Long id,
            @RequestBody @Valid FlightRequest flightRequest,
            @RequestHeader("X-User-Id") Long userId
    ) throws Exception {
        return ResponseEntity.ok(flightService.updateFlight(id,flightRequest,userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse>deleteFlight(
            @PathVariable("id") Long id,
            @RequestHeader("X-User-Id") Long userId
    ) throws Exception {
        flightService.deleteFlight(userId,id);
        return ResponseEntity.ok(new ApiResponse("Flight deleted successfully"));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<FlightResponse>updateStatus(
            @PathVariable("id") Long id,
            @RequestHeader("X-User-Id") Long userId,
            @RequestBody FlightStatus status
    ) throws Exception {
        return ResponseEntity.ok(flightService.changeStatus(userId,id,status));
    }
}
