package com.flyit.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(name = "flight_seat", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"flight_instance_id", "seat_code"})
})
public class FlightSeat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // We use FetchType.LAZY for performance so we don't accidentally load the flight details every time we query a seat
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "flight_instance_id", nullable = false)
    @JsonIgnore
    private FlightInstance flightInstance;

    @Column(name = "seat_code", nullable = false)
    private String seatCode; // e.g., "1A", "12C"

    @Column(name = "cabin_class", nullable = false)
    private String cabinClass; // e.g., "Economy", "Business"

    // The LLD Decision: Instead of absolute price, we store the multiplier
    @Column(name = "price_multiplier", nullable = false)
    private Double priceMultiplier;

    // This is what the user is competing to lock
    @Column(name = "is_available", nullable = false)
    @Builder.Default
    private Boolean isAvailable = true;

    // Seat characteristics for UX filtering
    @Column(name = "is_exit_row")
    @Builder.Default
    private Boolean isExitRow = false;

    @Column(name = "has_extra_legroom")
    @Builder.Default
    private Boolean hasExtraLegroom = false;

    @Column(name = "is_window")
    @Builder.Default
    private Boolean isWindow = false;

    @Column(name = "is_aisle")
    @Builder.Default
    private Boolean isAisle = false;

    // THE MOST IMPORTANT FIELD IN THE SYSTEM
    // Optimistic Locking to prevent double-booking at high concurrency
    @Version
    private Long version;
}
