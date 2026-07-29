package com.flyit.service;

import com.flyit.client.FlightOpsClient;
import com.flyit.client.PricingClient;
import com.flyit.model.Booking;
import com.flyit.model.Passenger;
import com.flyit.payload.dto.PricingQuote;
import com.flyit.payload.request.BookingRequest;
import com.flyit.payload.response.FlightInstanceResponse;
import com.flyit.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookingServiceImpl {
    private final BookingRepository bookingRepository;
    private final FlightOpsClient flightOpsClient;

    private  final  PricingDelegate pricingDelegate; // for fallback beheviour if the pricing service is not available

    public Booking createBooking(Long userId, BookingRequest request) throws Exception {
        int passengerCount = request.getPassengers().size();
        // 1. Verify Seats are Available
        FlightInstanceResponse flightInstanceResponse = flightOpsClient.getFlightInstanceById(request.getFlightInstanceId(), 1L);
        if (flightInstanceResponse.getAvailableSeats() < passengerCount) {
            throw new Exception("Not enough available seats on this flight!");
        }
        // 2. Fetch the Dynamic Price Quote
// Add this:
        PricingQuote quote = pricingDelegate.fetchPrice(request.getFlightInstanceId(), request.getSeatClass(), flightInstanceResponse);
        double totalPrice = quote.getFinalPrice() * passengerCount;

        Booking booking = Booking.builder()
                .userId(userId)
                .flightInstanceId(request.getFlightInstanceId())
                .seatClass(request.getSeatClass())
                .totalPrice(totalPrice)
                .status("CONFIRMED")
                // Generate a random 6-character PNR
                .bookingReference(UUID.randomUUID().toString().substring(0, 6).toUpperCase())
                .build();


        // 4. Map Passengers and link them to the Booking
        List<Passenger> passengers = request.getPassengers().stream().map(p ->
                Passenger.builder()
                        .firstName(p.getFirstName())
                        .lastName(p.getLastName())
                        .passportNumber(p.getPassportNumber())
                        .booking(booking) // VERY IMPORTANT: Links the passenger to the booking
                        .build()
        ).toList();

        booking.setPassengers(passengers);
        // Deduct the seats from the Flight!
        flightOpsClient.deductSeats(request.getFlightInstanceId(), passengerCount);

        // 5. Save to Database (This saves the Booking AND the Passengers due to CascadeType.ALL)
        return bookingRepository.save(booking);
    }
}
