package com.flyit.service;

import com.flyit.client.FlightOpsClient;
import com.flyit.payload.dto.PricingQuote;
import com.flyit.payload.response.FlightInstanceResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

import com.flyit.util.PricingCalculator;

@Service
@RequiredArgsConstructor
public class PricingServiceImpl {
    private final FlightOpsClient flightOpsClient;

    public PricingQuote getQuote(Long flightInstanceId, String seatClass) throws Exception {
        // Step A: Fetch Flight Data via Feign
        FlightInstanceResponse flight = flightOpsClient.getFlightInstanceById(flightInstanceId, null);

        if (flight == null) {
            throw new Exception("Flight Instance not found");
        }
        // Step B: Determine Base Price directly from the actual Flight Route
        double basePrice = 0.0;
        switch (seatClass.toUpperCase()) {
            case "ECONOMY":
                basePrice = flight.getEconomyPrice() != null ? flight.getEconomyPrice() : 0.0;
                break;
            case "BUSINESS":
                basePrice = flight.getBusinessPrice() != null ? flight.getBusinessPrice() : 0.0;
                break;
            case "FIRST":
                basePrice = flight.getFirstClassPrice() != null ? flight.getFirstClassPrice() : 0.0;
                break;
            default:
                throw new Exception("Invalid Seat Class");
        }

        return PricingCalculator.calculateQuote(
                basePrice,
                flight.getTotalSeats(),
                flight.getAvailableSeats(),
                flight.getDepartureDateTime(),
                seatClass,
                flightInstanceId
        );
    }

    public java.util.Map<String, PricingQuote> getAllQuotes(Long flightInstanceId) throws Exception {
        java.util.Map<String, PricingQuote> quotes = new java.util.HashMap<>();
        quotes.put("ECONOMY", getQuote(flightInstanceId, "ECONOMY"));
        quotes.put("BUSINESS", getQuote(flightInstanceId, "BUSINESS"));
        quotes.put("FIRST", getQuote(flightInstanceId, "FIRST"));
        return quotes;
    }

}
