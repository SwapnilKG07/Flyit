package com.flyit.payload.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AirlineDropdown {
    private Long id;
    private String name;
    private  String iataCode;
    private String icaoCode;
    private String logoUrl;

}
