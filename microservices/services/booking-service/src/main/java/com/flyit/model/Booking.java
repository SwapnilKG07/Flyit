package com.flyit.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Data
@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    @Column(unique = true, nullable = false)
    private String bookingReference; // e.g., "XY9K2L"

    @Column(nullable = false)
    private Long userId;

    private Long airlineId;

    @Column(nullable = false)
    private Long flightInstanceId;

    private String seatClass;
    private Double totalPrice;
    private String status; // e.g., "CONFIRMED", "CANCELLED"

    private String paymentMethod; // e.g., "SANDBOX", "CARD", "UPI", "STRIPE"
    private String paymentOrderId; // e.g., "order_..."
    private String paymentTransactionId; // e.g., "TXN_..."
    private String paymentStatus; // e.g., "SUCCESS", "REFUNDED", "FAILED"

    // Cascade = ALL means saving a Booking automatically saves all its Passengers!
    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private List<Passenger> passengers;
}
