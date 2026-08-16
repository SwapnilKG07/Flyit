package com.flyit.payload.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.Instant;


@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlightResponse {
    private Long id;
    private String flightNumber;
    private AirlineResponse airline;

    private AirportResponse departureAirport;
    private AirportResponse arrivalAirport;

    private Boolean isOperational;

    private Double economyPrice;
    private Double businessPrice;
    private Double firstClassPrice;

    private Instant createdAt;
    private Instant updatedAt;
}

