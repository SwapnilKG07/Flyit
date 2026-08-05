package com.flyit.payload.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class HoldRequest {
    @NotNull(message = "Flight Instance ID is mandatory")
    private Long flightInstanceId;

    @NotNull(message = "Seat ID is mandatory")
    private Long seatId;
}
