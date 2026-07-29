package com.flyit.payload.request;

import com.flyit.enums.AirlineStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.Instant;
import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
@Getter
@Setter
public class AirlineRequest {

    @NotBlank(message = "IATA code is mandatory.")
    @Size(max =2,min = 2 ,message = "IATA code must be of exactly 2 characters")
    private String iataCode;

    @NotBlank(message = "ICOA code is mandatory")
    @Size(max = 3,min = 3, message = "ICOA code must be exactly 3 characters")
    private String icaoCode;


    @NotBlank(message = "Name is required")
    private  String name;


    private String alias;

    private String logoUrl;

    private String website;


    private AirlineStatus status=AirlineStatus.ACTIVE;

    private String alliance;

    private  Long headquarterCityId;

    private Long updatedById;

    private String supportEmail;
    private String supportPhone;
    private String supportHours;
}
