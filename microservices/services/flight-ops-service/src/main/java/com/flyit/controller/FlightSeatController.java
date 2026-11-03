package com.flyit.controller;

import com.flyit.payload.response.FlightSeatResponse;
import com.flyit.service.FlightSeatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/seats")
@RequiredArgsConstructor
public class FlightSeatController {
    private final FlightSeatService flightSeatService;

    @PutMapping("/{id}/reserve")
    public ResponseEntity<FlightSeatResponse> reserveSeat(@PathVariable("id") Long id) throws Exception {
       return ResponseEntity.ok(flightSeatService.reserveSeat(id));
    }

    @PutMapping("/{id}/release")
    public ResponseEntity<FlightSeatResponse> releaseSeat(@PathVariable("id") Long id) throws Exception {
       return ResponseEntity.ok(flightSeatService.releaseSeat(id));
    }

    @GetMapping("/flight/{flightInstanceId}/seat-map")
    public ResponseEntity<List<FlightSeatResponse>> getSeatMap(@PathVariable("flightInstanceId") Long flightInstanceId) {
        return ResponseEntity.ok(flightSeatService.getSeatMap(flightInstanceId));
    }
}
