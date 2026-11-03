package com.flyit.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.flyit.enums.AircraftStatus;
import jakarta.persistence.*;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Entity
@EntityListeners(AuditingEntityListener.class)
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Builder
public class Aircraft {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long Id;

    @Column(unique = true,nullable = false)
    private String code;

    @Column(nullable = false,length = 50)
    private String manufacturer;

    @Column(nullable = false)
    private Integer seatingCapacity;

    @Column(name = "economy_seats")
    private  Integer economySeats=0;

    @Column(name = "premium_economy_seats")
    private Integer premiumEconomySeats=0;

    @Column(name = "business_seats")
    private Integer businessSeats =0;

    @Column(name = "first_class_seats")
    private Integer firstClassSeats=0;

    @Column(name = "range_km")
    private Integer rangeKm;

    @Column(name = "cruising_speed_kmh")
    private Integer cruisingSpeedKmh;

    @Column(name = "max_altitude_ft")
    private Integer maxAltitudeFt;

    @Column(name = "year_of_manufacture")
    private Integer yearOfManufacture;

    private String model;

    @Column(name = "registration_data")
    private LocalDate registrationDate;

    public LocalDate getRegistrationData() {
        return this.registrationDate;
    }

    public void setRegistrationData(LocalDate registrationData) {
        this.registrationDate = registrationData;
    }

    @Enumerated(EnumType.STRING)
    @Column(name = "status",nullable = false)
    private AircraftStatus status=AircraftStatus.ACTIVE;

    private Boolean isAvailable=true;

    @ManyToOne
    private Airline airline;

    private Long currentAirportId;

    @CreatedDate
    @Column(updatable = false,nullable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    private LocalDate nextMaintenanceDate;

    // Tell Jackson to serialize the decks downwards when an Aircraft is requested
    @JsonManagedReference
    @OneToMany(mappedBy = "aircraft", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<AircraftDeck> decks;

    public Integer getTotalSeats(){
        return premiumEconomySeats+economySeats+firstClassSeats+businessSeats;
    }

    public Boolean isOperational(){
        return Boolean.TRUE.equals(isAvailable) && AircraftStatus.ACTIVE.equals(status);
    }

    public Boolean requiresMaintenance(){
        return  nextMaintenanceDate !=null && nextMaintenanceDate.isBefore(LocalDate.now().plusWeeks(2));
    }
}

