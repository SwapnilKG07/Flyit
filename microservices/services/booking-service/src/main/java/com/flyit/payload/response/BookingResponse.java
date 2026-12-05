package com.flyit.payload.response;

import com.flyit.model.Passenger;
import com.flyit.payload.response.FlightInstanceResponse;
import lombok.*;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingResponse {
    private Long id;
    private String bookingReference;
    private Long userId;
    private Long airlineId;
    private Long flightInstanceId;
    private String seatClass;
    private Double totalPrice;
    private String status;
    private String paymentMethod;
    private String paymentTransactionId;
    private String paymentOrderId; // e.g., "order_..."
    private String paymentStatus;
    private List<Passenger> passengers;
    private FlightInstanceResponse flightInstance;
}
