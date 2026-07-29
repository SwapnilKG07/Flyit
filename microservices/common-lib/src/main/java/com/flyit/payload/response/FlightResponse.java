package com.flyit.payload.response;

import com.flyit.enums.FlightStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlightResponse {
    private Long id;
    private String flightNumber;
    private AirlineResponse airline;
    private AircraftResponse aircraft;

    private AirportResponse departureAirport;
    private AirportResponse arrivalAirport;

    private LocalDateTime departureTime;
    private LocalDateTime arrivalTime;

    private FlightStatus flightStatus;
    private Double lowestPrice;
    
    private Double economyPrice;
    private Double businessPrice;
    private Double firstClassPrice;
    
    private Integer totalAvailableSeats;

    private Instant createdAt;
    private Instant updatedAt;
}

