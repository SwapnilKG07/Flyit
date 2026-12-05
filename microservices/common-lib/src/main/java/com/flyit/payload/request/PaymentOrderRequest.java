package com.flyit.payload.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class PaymentOrderRequest {
    @NotNull(message = "Flight Instance ID is mandatory")
    private Long flightInstanceId;

    @NotBlank(message = "Seat Class is mandatory")
    @Pattern(regexp = "^(ECONOMY|BUSINESS|FIRST)$", message = "Seat class must be ECONOMY, BUSINESS, or FIRST")
    private String seatClass;

    @NotNull(message = "Passenger count is mandatory")
    @Min(value = 1, message = "At least one passenger is required")
    private Integer passengerCount;

    private Double ancillaryPrice;
}
