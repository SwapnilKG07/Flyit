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
        // Step B: Determine Base Price
        double basePrice = 0.0;
        switch (seatClass.toUpperCase()) {
            case "ECONOMY":
                basePrice = 100.0;
                break;
            case "BUSINESS":
                basePrice = 250.0;
                break;
            case "FIRST":
                basePrice = 500.0;
                break;
            default:
                throw new Exception("Invalid Seat Class");
        }
        double finalPrice = basePrice;
        StringBuilder message = new StringBuilder("Standard Pricing.");
        // Step C: Occupancy Factor (Supply & Demand)
        int bookedSeats = flight.getTotalSeats() - flight.getAvailableSeats();
        double occupancyRate = (double) bookedSeats / flight.getTotalSeats();
        if (occupancyRate > 0.80) {
            finalPrice = finalPrice * 1.5;
            message.setLength(0); // Clear standard message
            message.append("High Demand Surge (80%+ full). ");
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

}
