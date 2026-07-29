package com.flyit.payload.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PricingQuote {
    private Long flightInstanceId;
    private String seatClass;
    private Double basePrice;
    private Double finalPrice;
    private String appliedMultiplierMessage; // E.g., "Surge Pricing Active"
}