package com.flyit.controller;

import com.flyit.payload.request.AirportRequest;
import com.flyit.payload.response.AirportResponse;
import com.flyit.payload.response.ApiResponse;
import com.flyit.service.AirportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/airports")
public class AirportController {

    private final AirportService airportService;

    @GetMapping
    public ResponseEntity<List<AirportResponse>> getAllAirports() {
        return ResponseEntity.ok().body(airportService.getAllAirports());
    }

    @PostMapping
    public ResponseEntity<AirportResponse> createAirport(@Valid @RequestBody AirportRequest airportRequest) throws Exception {
        return ResponseEntity.status(HttpStatus.CREATED).body(airportService.createAirport(airportRequest));

    }

    @GetMapping("/{id}")
    public ResponseEntity<AirportResponse> getAirportById(@PathVariable(name = "id") Long id) throws Exception {
        return ResponseEntity.ok().body(airportService.getAirportById(id));
    }


    @GetMapping("/city/{id}")
    public ResponseEntity<List<AirportResponse>> getAirportsByCityId(@PathVariable("id") Long id) {
        return ResponseEntity.ok().body(airportService.getAirportByCityId(id));
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteAirport(@PathVariable("id") Long id) throws Exception {
        airportService.deleteAirport(id);
        return ResponseEntity.ok().body(new ApiResponse("Airport deleted successfully"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AirportResponse> updateAirport(@Valid @RequestBody AirportRequest airportRequest,@PathVariable("id") long id) throws Exception {
       return ResponseEntity.ok(airportService.updateAirport(id,airportRequest));
    }

}
