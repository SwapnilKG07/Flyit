package com.flyit.payload.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PassengerRequest {
    @NotBlank(message = "First name is mandatory")
    private String firstName;

    @NotBlank(message = "Last name is mandatory")
    private String lastName;

    @NotBlank(message = "Passport number is mandatory")
    @Size(min = 6, max = 15, message = "Invalid passport number length")
    private String passportNumber;

    @NotNull(message = "Seat ID is mandatory")
    private Long seatId;
}