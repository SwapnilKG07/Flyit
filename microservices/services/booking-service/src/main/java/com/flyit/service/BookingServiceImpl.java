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
import jakarta.transaction.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookingServiceImpl {
    private final BookingRepository bookingRepository;
    private final FlightOpsClient flightOpsClient;
    private final PricingDelegate pricingDelegate;
    private final RedisLockService redisLockService;

    public void holdSeat(Long flightInstanceId, Long seatId, String userId) throws Exception {
        boolean acquired = redisLockService.acquireTemporaryHold(flightInstanceId, seatId, userId);
        if (!acquired) {
            throw new Exception("Seat is temporarily held by another user. Please try again in a few minutes.");
        }
    }

    @Transactional(rollbackOn = Exception.class)
    public Booking confirmBooking(Long userId, BookingRequest request) throws Exception {
        int passengerCount = request.getPassengers().size();
        
        // 1. Validate Seats Available overall (sanity check)
        FlightInstanceResponse flightInstanceResponse = flightOpsClient.getFlightInstanceById(request.getFlightInstanceId(), 1L);
        if (flightInstanceResponse.getAvailableSeats() < passengerCount) {
            throw new Exception("Not enough available seats on this flight!");
        }

        // 2. Fetch Pricing
        PricingQuote quote = pricingDelegate.fetchPrice(request.getFlightInstanceId(), request.getSeatClass(), flightInstanceResponse);
        double totalPrice = quote.getFinalPrice() * passengerCount;

        // TODO: Integrate actual Payment Gateway (Stripe/Razorpay) here
        // If payment fails, throw Exception to trigger Saga rollback

        // 3. SAGA STEP 1: Hard Lock the Seats in MySQL
        // For each passenger, we must hit the reservation endpoint
        request.getPassengers().forEach(p -> {
            try {
                // Triggers the @Version check in flight-ops-service
                flightOpsClient.reserveSeat(p.getSeatId());
            } catch (Exception e) {
                // If the optimistic lock fails (or another error), the @Transactional will roll back this method
                // Note: Feign exceptions are RuntimeExceptions, so they will propagate and trigger rollback automatically
                throw new RuntimeException("Failed to lock seat " + p.getSeatId() + ": " + e.getMessage());
            }
        });

        // 5. Create Booking Entity
        Booking booking = Booking.builder()
                .userId(userId)
                .flightInstanceId(request.getFlightInstanceId())
                .seatClass(request.getSeatClass())
                .totalPrice(totalPrice)
                .status("CONFIRMED")
                .bookingReference(UUID.randomUUID().toString().substring(0, 6).toUpperCase())
                .build();

        // 6. Map Passengers with seat details
        List<Passenger> passengers = request.getPassengers().stream().map(p ->
                Passenger.builder()
                        .firstName(p.getFirstName())
                        .lastName(p.getLastName())
                        .passportNumber(p.getPassportNumber())
                        .seatId(p.getSeatId())
                        // seatCode could be fetched from the reserveSeat response, but for simplicity we assume the frontend sent it if needed, or we just map seatId.
                        .booking(booking)
                        .build()
        ).toList();

        booking.setPassengers(passengers);

        // Deduct the general capacity (this might be redundant now that individual seats are locked, but keeps the dashboard fast)
        flightOpsClient.deductSeats(request.getFlightInstanceId(), passengerCount);

        // 7. Save to Database
        Booking savedBooking = bookingRepository.save(booking);

        // 8. Cleanup Redis Holds
        request.getPassengers().forEach(p -> {
            redisLockService.releaseTemporaryHold(request.getFlightInstanceId(), p.getSeatId());
        });

        return savedBooking;
    }
}
