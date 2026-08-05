package com.flyit.payload.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlightSeatResponse {
    private Long id;
    private Long flightInstanceId;
    private String seatCode;
    private String cabinClass;
    private Double priceMultiplier;
    
    private Boolean isAvailable;
    private Boolean isExitRow;
    private Boolean hasExtraLegroom;
    private Boolean isWindow;
    private Boolean isAisle;
}
