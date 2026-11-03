package com.flyit.service;

import com.flyit.client.FlightOpsClient;
import com.flyit.payload.dto.PricingQuote;
import com.flyit.payload.response.FlightInstanceResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class PricingServiceImpl {
    private final FlightOpsClient flightOpsClient;

    public PricingQuote getQuote(Long flightInstanceId, String seatClass) throws Exception {
        // Step A: Fetch Flight Data via Feign
        FlightInstanceResponse flight = flightOpsClient.getFlightInstanceById(flightInstanceId,1L);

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
        double finalPrice = basePrice;
        StringBuilder message = new StringBuilder("Standard Pricing.");
        // Step C: Occupancy Factor (Supply & Demand)
        int totalSeats = flight.getTotalSeats() != null ? flight.getTotalSeats() : 0;
        int availableSeats = flight.getAvailableSeats() != null ? flight.getAvailableSeats() : 0;
        if (totalSeats > 0) {
            int bookedSeats = Math.max(0, totalSeats - availableSeats);
            double occupancyRate = (double) bookedSeats / totalSeats;
            if (occupancyRate > 0.80) {
                finalPrice = finalPrice * 1.5;
                message.setLength(0); // Clear standard message
                message.append("High Demand Surge (80%+ full). ");
            }
        }

        // Step D: Urgency Factor (Last Minute Bookings)
        long daysUntilDeparture = ChronoUnit.DAYS.between(LocalDateTime.now(), flight.getDepartureDateTime());
        if (daysUntilDeparture >= 0 && daysUntilDeparture < 3) {
            finalPrice = finalPrice * 1.3;
            if (message.toString().equals("Standard Pricing.")) message.setLength(0);
            message.append("Last Minute Booking Surge.");
        }
        finalPrice = Math.round(finalPrice * 100.0) / 100.0;
        // Step E: Build the Quote
        return PricingQuote.builder()
                .flightInstanceId(flightInstanceId)
                .seatClass(seatClass.toUpperCase())
                .basePrice(basePrice)
                .finalPrice(finalPrice)
                .appliedMultiplierMessage(message.toString().trim())
                .build();
    }

    public java.util.Map<String, PricingQuote> getAllQuotes(Long flightInstanceId) throws Exception {
        java.util.Map<String, PricingQuote> quotes = new java.util.HashMap<>();
        quotes.put("ECONOMY", getQuote(flightInstanceId, "ECONOMY"));
        quotes.put("BUSINESS", getQuote(flightInstanceId, "BUSINESS"));
        quotes.put("FIRST", getQuote(flightInstanceId, "FIRST"));
        return quotes;
    }

}
