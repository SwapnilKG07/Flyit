package com.flyit.service;

import com.flyit.client.FlightOpsClient;
import com.flyit.model.Booking;
import com.flyit.model.OutboxEvent;
import com.flyit.model.Passenger;
import com.flyit.payload.dto.PricingQuote;
import com.flyit.payload.event.BookingConfirmedEvent;
import com.flyit.payload.request.BookingRequest;
import com.flyit.payload.response.BookingResponse;
import com.flyit.payload.response.FlightInstanceResponse;
import com.flyit.repository.BookingRepository;
import com.flyit.repository.OutboxEventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookingServiceImpl {
    private final BookingRepository bookingRepository;
    private final FlightOpsClient flightOpsClient;
    private final PricingDelegate pricingDelegate;
    private final RedisLockService redisLockService;

    private final OutboxEventRepository outboxEventRepository;
    private final ObjectMapper objectMapper; // Used to convert Java objects to JSON strings

    public void holdSeat(Long flightInstanceId, Long seatId, String userId) throws Exception {
        FlightInstanceResponse flightInstanceResponse = flightOpsClient.getFlightInstanceById(flightInstanceId, 1L);
        if (flightInstanceResponse != null && flightInstanceResponse.getDepartureDateTime() != null && flightInstanceResponse.getDepartureDateTime().isBefore(LocalDateTime.now())) {
            throw new Exception("Cannot hold seat because this flight has already departed.");
        }

        boolean acquired = redisLockService.acquireTemporaryHold(flightInstanceId, seatId, userId);
        if (!acquired) {
            throw new Exception("Seat is temporarily held by another user. Please try again in a few minutes.");
        }
    }

    public void releaseSeatHold(Long flightInstanceId, Long seatId) {
        redisLockService.releaseTemporaryHold(flightInstanceId, seatId);
    }

    @Transactional(rollbackOn = Exception.class)
    public BookingResponse confirmBooking(Long userId, BookingRequest request) throws Exception {
        int passengerCount = request.getPassengers().size();
        
        // 1. Validate Seats Available overall (sanity check)
        FlightInstanceResponse flightInstanceResponse = flightOpsClient.getFlightInstanceById(request.getFlightInstanceId(), 1L);
        if (flightInstanceResponse != null && flightInstanceResponse.getDepartureDateTime() != null && flightInstanceResponse.getDepartureDateTime().isBefore(LocalDateTime.now())) {
            throw new Exception("Cannot book this flight because it has already departed.");
        }
        // LEGACY CHECK REMOVED: We now rely purely on individual FlightSeat optimistic locking
        // if (flightInstanceResponse.getAvailableSeats() < passengerCount) {
        //     throw new Exception("Not enough available seats on this flight!");
        // }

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
                        .documentNumber(p.getDocumentNumber())
                        .gender(p.getGender())
                        .age(p.getAge())
                        .seatId(p.getSeatId())
                        .seatCode(p.getSeatCode()) // Map seatCode from frontend
                        .booking(booking)
                        .build()
        ).toList();

        booking.setPassengers(passengers);

        // Deduct the general capacity (this might be redundant now that individual seats are locked, but keeps the dashboard fast)
        // LEGACY CHECK REMOVED: The flight-ops-service deductSeats API fails if the global capacity hits 0. We no longer use global capacity.
        // flightOpsClient.deductSeats(request.getFlightInstanceId(), passengerCount);

        // 7. Save to Database
        Booking savedBooking = bookingRepository.save(booking);

        // 8. Cleanup Redis Holds
        request.getPassengers().forEach(p -> {
            redisLockService.releaseTemporaryHold(request.getFlightInstanceId(), p.getSeatId());
        });
        // 9. TRANSACTIONAL OUTBOX: Save the Event to MySQL
        // For learning purposes, let's hardcode the user's preference to EMAIL

        BookingConfirmedEvent event = BookingConfirmedEvent.builder()
                .bookingReference(savedBooking.getBookingReference())
                .userId(userId)
                .totalPrice(totalPrice)
                .notificationPreference(com.flyit.enums.NotificationType.EMAIL)
                .build();

        // Convert the object to a JSON String
        String payloadJson = objectMapper.writeValueAsString(event);

        OutboxEvent outboxEvent = OutboxEvent.builder()
                .aggregateType("booking-events") // This is the Kafka Topic name!
                .aggregateId(savedBooking.getBookingReference())
                .payload(payloadJson)
                .createdAt(java.time.LocalDateTime.now())
                .processed(false)
                .build();

        outboxEventRepository.save(outboxEvent);

        return mapToBookingResponse(savedBooking, flightInstanceResponse);
    }

    public List<BookingResponse> getBookingsByUserId(Long userId) {
        List<Booking> bookings = bookingRepository.findByUserIdOrderByIdDesc(userId);
        return bookings.stream().map(this::mapToBookingResponse).toList();
    }

    public BookingResponse getBookingById(Long id, Long userId) throws Exception {
        Booking booking = bookingRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new Exception("Booking not found with ID: " + id));
        return mapToBookingResponse(booking);
    }

    public BookingResponse getBookingByReference(String bookingReference) throws Exception {
        Booking booking = bookingRepository.findByBookingReference(bookingReference)
                .orElseThrow(() -> new Exception("Booking not found with reference: " + bookingReference));
        return mapToBookingResponse(booking);
    }

    private BookingResponse mapToBookingResponse(Booking booking) {
        FlightInstanceResponse flightInstance = null;
        try {
            flightInstance = flightOpsClient.getFlightInstanceById(booking.getFlightInstanceId(), 1L);
        } catch (Exception e) {
            // Flight ops service might be unreachable or instance might not exist
        }
        return mapToBookingResponse(booking, flightInstance);
    }

    private BookingResponse mapToBookingResponse(Booking booking, FlightInstanceResponse flightInstance) {
        return BookingResponse.builder()
                .id(booking.getId())
                .bookingReference(booking.getBookingReference())
                .userId(booking.getUserId())
                .flightInstanceId(booking.getFlightInstanceId())
                .seatClass(booking.getSeatClass())
                .totalPrice(booking.getTotalPrice())
                .status(booking.getStatus())
                .passengers(booking.getPassengers())
                .flightInstance(flightInstance)
                .build();
    }

    public List<BookingResponse> getRecentBookings() {
        return bookingRepository.findTop10ByOrderByIdDesc()
                .stream()
                .map(this::mapToBookingResponse)
                .toList();
    }

    public Map<String, Object> getBookingStats() {
        Map<String, Object> stats = new HashMap<>();
        Double revenue = bookingRepository.sumConfirmedRevenue();
        long activeBookings = bookingRepository.countByStatus("CONFIRMED");
        long totalBookings = bookingRepository.count();
        stats.put("totalRevenue", revenue != null ? revenue : 0.0);
        stats.put("activeBookings", activeBookings);
        stats.put("totalBookings", totalBookings);
        return stats;
    }
}
