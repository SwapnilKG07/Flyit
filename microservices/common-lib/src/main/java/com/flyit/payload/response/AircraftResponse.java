package com.flyit.payload.response;

import com.flyit.enums.AircraftStatus;
import lombok.*;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
    @Builder
public class AircraftResponse {
    private Long Id;
    private String code;
    private String manufacturer;
    private Integer seatingCapacity;
    private  Integer economySeats;
    private Integer premiumEconomySeats;
    private Integer businessSeats;
    private Integer firstClassSeats;
    private Integer rangeKm;
    private Integer cruisingSpeedKmh;
    private Integer maxAltitudeFt;
    private Integer yearOfManufacture;
    private LocalDate registrationDate;
    private LocalDate registrationData;
    private LocalDate nextMaintenanceDate;
    private AircraftStatus status;
    private Boolean isAvailable;
    private  String model;

    private Long airlineId;
    private String airlineName;
    private String airlineIataCode;

    private Long currentAirportId;
    private String currentAirportCity;
    private String currentAirportCode;
    private String currentAirportName;

    private Integer totalSeats;
    private Boolean requireMaintenance;
    private Boolean isOperational;

    private Instant createdAt;
    private LocalDateTime updatedAt;

}
