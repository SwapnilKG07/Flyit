package com.flyit.controller;

import com.flyit.enums.AirlineStatus;
import com.flyit.payload.request.AirlineRequest;
import com.flyit.payload.response.AirlineDropdown;
import com.flyit.payload.response.AirlineResponse;
import com.flyit.payload.response.ApiResponse;
import com.flyit.service.AirlineService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/airline")
@RequiredArgsConstructor
public class AirlineController {
    private  final AirlineService airlineService;

    @PostMapping
    public ResponseEntity<AirlineResponse> createAirline(@RequestBody @Valid AirlineRequest airlineRequest, @RequestHeader("X-User-Id")Long userId){
        return  ResponseEntity.status(HttpStatus.CREATED).body(airlineService.createAirline(airlineRequest,userId));
    }

    @GetMapping("/admin")
    public ResponseEntity<AirlineResponse> getAirlineByOwner(@RequestHeader("X-User-Id") Long userId) throws Exception {
        return ResponseEntity.ok(airlineService.getAirlineByOwner(userId));
    }


    @GetMapping("/{id}")
    public ResponseEntity<AirlineResponse> getAirlineById(@PathVariable(name = "id")Long id) throws Exception {
        return ResponseEntity.ok(airlineService.getAirlineById(id));
    }

    @GetMapping
    public ResponseEntity<Page<AirlineResponse>> getAllAirlines(Pageable pageable) {
        return ResponseEntity.ok(airlineService.getAllAirlines(pageable));
    }

    @GetMapping("/dropdown")
    public ResponseEntity<List<AirlineDropdown>> getAirlineForDropdown() {
        return ResponseEntity.ok(airlineService.getAirlineDropdown());
    }

    @PutMapping
    public  ResponseEntity<AirlineResponse>updateAirline(@RequestBody @Valid AirlineRequest airlineRequest,@RequestHeader("X-User-Id") Long userId) throws Exception {
        return  ResponseEntity.ok(airlineService.updateAirline(airlineRequest,userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse>deleteAirline(@PathVariable("id") Long id,@RequestHeader("X-User-Id") Long userId) throws Exception {
       airlineService.deleteAirline(id,userId);
       return ResponseEntity.ok(new ApiResponse("Airline deleted"));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<AirlineResponse> approveAirline(@PathVariable("id") Long id) throws Exception {
        return ResponseEntity.ok(airlineService.changeStatusByAdmin(id, AirlineStatus.ACTIVE));
    }

    @PostMapping("/{id}/suspend")
    public ResponseEntity<AirlineResponse> suspendAirline(@PathVariable("id") Long id) throws Exception {
        return ResponseEntity.ok(airlineService.changeStatusByAdmin(id, AirlineStatus.INACTIVE));
    }

    @PostMapping("/{id}/ban")
    public ResponseEntity<AirlineResponse> banAirline(@PathVariable("id") Long id) throws Exception {
        return ResponseEntity.ok(airlineService.changeStatusByAdmin(id, AirlineStatus.BANNED));
    }

}
