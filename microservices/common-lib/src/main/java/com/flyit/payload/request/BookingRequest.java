package com.flyit.payload.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class BookingRequest {
    @NotNull(message = "Flight Instance ID is mandatory")
    private Long flightInstanceId;

    @NotBlank(message = "Seat Class is mandatory")
    @Pattern(regexp = "^(ECONOMY|BUSINESS|FIRST)$", message = "Seat class must be ECONOMY, BUSINESS, or FIRST")
    private String seatClass;

    @NotNull(message = "Passenger list cannot be null")
    @Size(min = 1, message = "At least one passenger must be provided")
    @Valid // <-- CRITICAL: This tells Spring to also validate the fields inside the PassengerRequest objects!
    private List<PassengerRequest> passengers;

    private Double ancillaryPrice;

    private String paymentMethod; // e.g. "SANDBOX", "CARD", "UPI", "STRIPE"
    private String paymentTransactionId; // Reference or transaction ID

    // Razorpay verification fields (sent when paymentMethod = RAZORPAY)
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
}
