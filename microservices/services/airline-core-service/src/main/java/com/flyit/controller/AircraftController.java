package com.flyit.controller;

import com.flyit.mapper.AircraftMapper;
import com.flyit.model.Aircraft;
import com.flyit.payload.request.AircraftRequest;
import com.flyit.payload.request.SeatMapRequest;
import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.ApiResponse;
import com.flyit.payload.response.SeatMapResponse;
import com.flyit.service.AircraftService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/aircrafts")
public class AircraftController {

    private final AircraftService aircraftService;

    @PostMapping
    public ResponseEntity<AircraftResponse> createAircraft(
            @Valid @RequestBody AircraftRequest aircraftRequest,
            @RequestHeader("X-User-Id") Long userId
    ) throws Exception {
        AircraftResponse aircraftResponse = aircraftService.createAircraft(aircraftRequest, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(aircraftResponse);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AircraftResponse> getAircraftById(@PathVariable("id") Long id) throws Exception {
        return ResponseEntity.ok(aircraftService.getById(id));
    }

    @GetMapping
    public ResponseEntity<List<AircraftResponse>> listAllAircrafts(
            @RequestHeader("X-User-Id") Long userId
    ) throws Exception {
        return ResponseEntity.ok(aircraftService.listAllAircraftByOwner(userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AircraftResponse> updateAircraft(@RequestHeader("X-User-Id") Long userId,
                                                           @RequestBody AircraftRequest request,
                                                           @PathVariable("id") Long id
    ) throws Exception {
        return ResponseEntity.ok(aircraftService.updateAircraft(request, userId, id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteAircraft(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable("id") Long id
    ) throws Exception {
        aircraftService.deleteAircraft(id, userId);
        return ResponseEntity.ok(new ApiResponse("Aircraft deleted successfully"));
    }

    @GetMapping("/{id}/seat-map")
    public ResponseEntity<SeatMapResponse> getAircraftSeatMap(@PathVariable("id") Long id, @RequestHeader("X-User-Id") Long userId) throws Exception {
        return ResponseEntity.ok(aircraftService.getAircraftSeatMap(id, userId));
    }

    @PostMapping("/{id}/seat-map")
    @PutMapping("/{id}/seat-map") // Add this!
    public ResponseEntity<SeatMapResponse> createSeatMap(@PathVariable("id") Long id, @RequestHeader("X-User-Id") Long userId, @RequestBody SeatMapRequest request) throws Exception {
        return ResponseEntity.ok(aircraftService.createSeatMap(request, userId,id));
    }
}
