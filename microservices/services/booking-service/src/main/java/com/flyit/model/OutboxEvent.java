package com.flyit.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "outbox_events")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OutboxEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // store the topic name here in case we have multiple event types later
    @Column(nullable = false)
    private String aggregateType;

    // The unique ID of the thing that happened (e.g., Booking Reference)
    @Column(nullable = false)
    private String aggregateId;

    // Convert the BookingConfirmedEvent object into a JSON string and store it here!
    @Column(nullable = false, columnDefinition = "TEXT")
    private String payload;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    // The most important field: Has the cron-job published this to Kafka yet?
    @Column(nullable = false)
    private boolean processed;
}