package com.flyit.model;

import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.flyit.embeddable.Support;
import com.flyit.enums.AirlineStatus;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import java.time.Instant;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@Builder
public class Airline {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long Id;

    @Column(unique = true ,nullable = false)
    private String iataCode;

    @Column(unique = true,nullable = false)
    private String icaoCode;

    @Column(nullable = false)
    private  String name;

    @Column(nullable = false)
    private long ownerId;

    private String alias;

    private String logoUrl;

    private String website;

    @Enumerated(EnumType.STRING)
    private AirlineStatus status=AirlineStatus.ACTIVE;

    private String alliance;

    private  Long headquarterCityId;

    private Long updatedById;


    @CreatedDate
    @Column(updatable = false,nullable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @Embedded
    private Support support;
}
