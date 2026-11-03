package com.flyit.payload.response;

import com.flyit.enums.FlightStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;


@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class FlightInstanceResponse {

    private Long id;

    private Long flightId;
    private String flightNumber;

    private Long airlineId;
    private String airlineName;
    private String airlineLogo;
    private Long aircraftId;
    private String aircraftModal;
    private String aircraftCode;
    private AirportResponse departureAirport;
    private AirportResponse arrivalAirport;

    private LocalDateTime departureDateTime;
    private LocalDateTime arrivalDateTime;

    private String formatedDuration;

    private Integer totalSeats;
    private Integer availableSeats;

    private FlightStatus status;

    private Double economyPrice;
    private Double businessPrice;
    private Double firstClassPrice;

    private Double dynamicEconomyPrice;
    private Double dynamicBusinessPrice;
    private Double dynamicFirstClassPrice;
    private Boolean isSurgeActive;
    private String surgeReason;

    private Integer minAdvanceBookingDays;
    private Integer maxAdvanceBookingDays;
    private Boolean isActive;
}
