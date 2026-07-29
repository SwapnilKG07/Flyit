package com.flyit.controller;

import com.flyit.payload.request.FlightScheduleRequest;
import com.flyit.payload.response.ApiResponse;
import com.flyit.payload.response.FlightScheduleResponse;
import com.flyit.service.FlightScheduleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("api/flight-schedules")
@RequiredArgsConstructor
public class FlightScheduleController {

        private  final FlightScheduleService flightScheduleService;


        @PostMapping
        public ResponseEntity<FlightScheduleResponse>createFlightSchedule(
                @RequestBody @Valid FlightScheduleRequest flightScheduleRequest,
                @RequestHeader("X-User-Id") Long userId
                ) throws Exception {
           return  ResponseEntity.status(HttpStatus.CREATED).body( flightScheduleService.createFlightSchedule(userId,flightScheduleRequest));
        }

        @GetMapping("/{id}")
        public ResponseEntity<FlightScheduleResponse>getFlightScheduleById(
                @PathVariable("id") Long id
        ) throws Exception {
           return  ResponseEntity.ok(flightScheduleService.getFlightScheduleById(id));
        }

        @GetMapping
        public ResponseEntity<?>getFlightSchedules(
                @RequestHeader("X-User-Id") Long userId
        ){
            return ResponseEntity.ok(flightScheduleService.getFlightScheduleByAirline(userId));
        }

        @PutMapping("/{id}")
        public ResponseEntity<FlightScheduleResponse>updateFlight(
                @PathVariable("id") Long id,
                @RequestBody FlightScheduleRequest flightScheduleRequest
        ) throws Exception {

            return ResponseEntity.ok(flightScheduleService.updateFlightSchedule(id,flightScheduleRequest));
        }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteFlight(
            @PathVariable("id") Long id
    ) throws Exception {
        flightScheduleService.deleteFlightSchedule(id);
        return ResponseEntity.ok(new ApiResponse("Flight schedule deleted"));
    }

}
