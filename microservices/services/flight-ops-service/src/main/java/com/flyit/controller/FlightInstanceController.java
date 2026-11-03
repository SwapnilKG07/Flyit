package com.flyit.controller;

import com.flyit.payload.request.FlightInstanceRequest;
import com.flyit.payload.response.ApiResponse;
import com.flyit.payload.response.FlightInstanceResponse;
import com.flyit.service.FlightInstanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.java.Log;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.PatchMapping;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/flight-instance")
@RequiredArgsConstructor
public class FlightInstanceController {
    private final FlightInstanceService flightInstanceService;

    @PostMapping
    public ResponseEntity<FlightInstanceResponse> createFlightInstance(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody FlightInstanceRequest request) throws Exception {
        return ResponseEntity.status(HttpStatus.CREATED).body(flightInstanceService.createFlightInstance(userId, request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FlightInstanceResponse> getById(
            @PathVariable("id") Long id,
            @RequestHeader(name = "X-User-Id", required = false) Long userId) throws Exception {
        return ResponseEntity.ok(flightInstanceService.getFlightInstanceById(id, userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteFlight(@PathVariable("id") Long id) throws Exception {
        flightInstanceService.deleteFlightInstance(id);
        return ResponseEntity.ok(new ApiResponse("Flight instance deleted"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FlightInstanceResponse> updateFlightInstance(
            @PathVariable("id") Long id,
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody FlightInstanceRequest request
    ) throws Exception {
        return ResponseEntity.ok(flightInstanceService.updateFlightInstance(userId,id, request));
    }

    @PatchMapping("/{id}/aircraft/{aircraftId}")
    public ResponseEntity<FlightInstanceResponse> assignAircraft(
            @PathVariable("id") Long id,
            @PathVariable("aircraftId") Long aircraftId,
            @RequestHeader("X-User-Id") Long userId
    ) throws Exception {
        return ResponseEntity.ok(flightInstanceService.assignAircraft(userId, id, aircraftId));
    }

    @GetMapping("/airline")
    public ResponseEntity<Page<FlightInstanceResponse>> listFlightInstanceByAirline(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(name = "departureAirportId", required = false) Long departureAirportId,
            @RequestParam(name = "arrivalAirportId", required = false) Long arrivalAirportId,
            @RequestParam(name = "flightId", required = false) Long flightId,
            @RequestParam(name = "onDate", required = false) LocalDate onDate,
            @RequestParam(name = "upcomingOnly", required = false) Boolean upcomingOnly,
            Pageable pageable

    ) throws Exception {
        return ResponseEntity.ok(flightInstanceService.getByAirlineId(userId, departureAirportId, arrivalAirportId, flightId, onDate, upcomingOnly, pageable));
    }

    @GetMapping("/search")
    public ResponseEntity<Page<FlightInstanceResponse>> searchPublicFlights(
            @RequestParam(name = "departureAirportId", required = false) Long departureAirportId,
            @RequestParam(name = "arrivalAirportId", required = false) Long arrivalAirportId,
            @RequestParam(name = "onDate", required = false) LocalDate onDate,
            Pageable pageable
    ) throws Exception {
        return ResponseEntity.ok(flightInstanceService.searchPublicFlights(departureAirportId, arrivalAirportId, onDate, pageable));
    }

    @PutMapping("/{id}/deduct-seats")
    public ResponseEntity<Void> deductSeats(@PathVariable("id") Long id, @RequestParam("count") int count) throws Exception {
        flightInstanceService.deductSeats(id, count);
        return ResponseEntity.ok().build();
    }
}
