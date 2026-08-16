package com.flyit.payload.request;

import com.flyit.enums.FlightStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.*;

import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
@Getter
@Setter
public class FlightInstanceRequest {

    @NotNull(message ="Flight Id is required")
    private Long flightId;


    private Long scheduleId;

    private Long departureAirportId;

    private Long arrivalAirportId;

    private Long aircraftId;
    @NotNull(message ="Departure date-time is required")
    private LocalDateTime departureDateTime;

     @NotNull(message= "Arrival date-time is required")
     private LocalDateTime arrivalDateTime;

    @NotNull(message= "Total seats is required")
    @Positive
    private Integer totalSeats;

    @PositiveOrZero
    private Integer availableSeats;

    private FlightStatus status;

    private Integer minAdvancedBookingDays;
    private Integer maxAdvancedBookingDays;
    private Boolean isActive;
}
