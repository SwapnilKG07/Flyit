package com.flyit.controller;

import com.flyit.payload.response.FlightSeatResponse;
import com.flyit.service.FlightSeatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("api/seats")
@RequiredArgsConstructor
public class FlightSeatController {
    private final FlightSeatService flightSeatService;

    @PutMapping("/{id}/reserve")
    public ResponseEntity<FlightSeatResponse> reserveSeat( @PathVariable("id") Long id) throws Exception {
       return  ResponseEntity.ok(flightSeatService.reserveSeat(id));

    }
}
