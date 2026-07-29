package com.flyit.payload.response;

import com.flyit.embeddable.Support;
import com.flyit.enums.AirlineStatus;
import com.flyit.payload.dto.UserDTO;
import lombok.*;

import java.time.Instant;
import java.time.LocalDateTime;


@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AirlineResponse {

    private Long Id;


    private String iataCode;
    private String icaoCode;

    private  String name;
    private String alias;

    private String logoUrl;
    private String website;


    private AirlineStatus status;

    private String alliance;

    private Instant createdAt;
    private LocalDateTime updatedAt;

    private  Long headquarterCityId;

    private Long ownerId;
    private UserDTO owner;

    private Long updatedById;

    private Support support;
}
