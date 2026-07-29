package com.flyit.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class FlightSchedule {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    //One flight can have multiple schedule
    @ManyToOne
    private Flight flight;

    @Column(nullable = false)
    private Long departureAirportId;

    @Column(nullable = false)
    private Long arrivalAirportId;

    @Column(nullable = false)
    private LocalTime departureDateTime;

    @Column(nullable = false)
    private LocalTime arrivalDateTime;

    @Column(nullable = false)
    private LocalDate startDate;
    @Column(nullable = false)
    private LocalDate endDate;

    @ElementCollection
    @Enumerated(EnumType.STRING)
    private List<DayOfWeek>operatingDays;
    // 11/03/2026 to 10/04/2026 -> 11 March to 10 April
    // mon,tue,wed,thu -> 4 days per week

    private Boolean isActive=true;

}
