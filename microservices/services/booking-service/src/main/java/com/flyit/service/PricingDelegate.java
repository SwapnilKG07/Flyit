package com.flyit.service;

import com.flyit.client.PricingClient;
import com.flyit.payload.dto.PricingQuote;
import com.flyit.payload.response.FlightInstanceResponse;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class PricingDelegate {
    private final PricingClient pricingClient;

    @CircuitBreaker(name = "pricingService", fallbackMethod = "pricingFallback")
    public PricingQuote fetchPrice(Long flightInstanceId, String seatClass, FlightInstanceResponse flight) {
        return pricingClient.getQuote(flightInstanceId, seatClass);
    }

    // THE FALLBACK METHOD
    public PricingQuote pricingFallback(Long flightInstanceId, String seatClass, FlightInstanceResponse flight, Throwable t) {
        log.error("Pricing Service is DOWN! Triggering Fallback for FlightInstance: {}", flightInstanceId);

        double fallbackPrice = 0.0;

        if (flight != null) {
            if (seatClass.equalsIgnoreCase("ECONOMY")) {
                fallbackPrice = flight.getEconomyPrice() != null ? flight.getEconomyPrice() : 0.0;
            } else if (seatClass.equalsIgnoreCase("BUSINESS")) {
                fallbackPrice = flight.getBusinessPrice() != null ? flight.getBusinessPrice() : 0.0;
            } else if (seatClass.equalsIgnoreCase("FIRST")) {
                fallbackPrice = flight.getFirstClassPrice() != null ? flight.getFirstClassPrice() : 0.0;
            }
        }
        return PricingQuote.builder()
                .finalPrice(fallbackPrice)
                .appliedMultiplierMessage("Offline Fallback Price Applied")
                .build();
    }
}
