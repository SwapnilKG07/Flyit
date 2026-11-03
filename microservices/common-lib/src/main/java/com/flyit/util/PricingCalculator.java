package com.flyit.util;

import com.flyit.payload.dto.PricingQuote;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

public class PricingCalculator {

    public static PricingQuote calculateQuote(
            Double basePrice,
            Integer totalSeats,
            Integer availableSeats,
            LocalDateTime departureDateTime,
            String seatClass,
            Long flightInstanceId
    ) {
        if (basePrice == null) {
            basePrice = 0.0;
        }
        double finalPrice = basePrice;
        StringBuilder message = new StringBuilder("Standard Pricing.");
        boolean isSurging = false;

        // Occupancy Factor (Supply & Demand): > 80% occupancy
        if (totalSeats != null && totalSeats > 0 && availableSeats != null) {
            int bookedSeats = Math.max(0, totalSeats - availableSeats);
            double occupancyRate = (double) bookedSeats / totalSeats;
            if (occupancyRate > 0.80) {
                finalPrice = finalPrice * 1.5;
                message.setLength(0);
                message.append("High Demand Surge (80%+ full). ");
                isSurging = true;
            }
        }

        // Urgency Factor (Last Minute Bookings): < 3 days to departure
        if (departureDateTime != null) {
            long daysUntilDeparture = ChronoUnit.DAYS.between(LocalDateTime.now(), departureDateTime);
            if (daysUntilDeparture >= 0 && daysUntilDeparture < 3) {
                finalPrice = finalPrice * 1.3;
                if (!isSurging) {
                    message.setLength(0);
                }
                message.append("Last Minute Booking Surge.");
                isSurging = true;
            }
        }

        finalPrice = Math.round(finalPrice * 100.0) / 100.0;

        return PricingQuote.builder()
                .flightInstanceId(flightInstanceId)
                .seatClass(seatClass != null ? seatClass.toUpperCase() : "ECONOMY")
                .basePrice(basePrice)
                .finalPrice(finalPrice)
                .appliedMultiplierMessage(message.toString().trim())
                .build();
    }
}
