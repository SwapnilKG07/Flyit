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
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import com.flyit.payload.request.PaymentOrderRequest;
import com.flyit.payload.response.PaymentOrderResponse;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingServiceImpl {
    private final BookingRepository bookingRepository;
    private final FlightOpsClient flightOpsClient;
    private final PricingDelegate pricingDelegate;
    private final RedisLockService redisLockService;

    private final RazorpayService razorpayService;

    private final OutboxEventRepository outboxEventRepository;
    private final ObjectMapper objectMapper; // Used to convert Java objects to JSON strings

    public void holdSeat(Long flightInstanceId, Long seatId, String userId) throws Exception {
        FlightInstanceResponse flightInstanceResponse = flightOpsClient.getFlightInstanceById(flightInstanceId, null);
        if (flightInstanceResponse != null && flightInstanceResponse.getDepartureDateTime() != null && flightInstanceResponse.getDepartureDateTime().isBefore(LocalDateTime.now())) {
            throw new Exception("Cannot hold seat because this flight has already departed.");
        }

        boolean acquired = redisLockService.acquireTemporaryHold(flightInstanceId, seatId, userId);
        if (!acquired) {
            throw new Exception("Seat is temporarily held by another user. Please try again in a few minutes.");
        }
    }

    public void releaseSeatHold(Long flightInstanceId, Long seatId, String userId) throws Exception {
        boolean released = redisLockService.releaseTemporaryHold(flightInstanceId, seatId, userId);
        if (!released) {
            throw new Exception("Unauthorized or seat hold has already expired.");
        }
    }

    public PaymentOrderResponse createPaymentOrder(Long userId, PaymentOrderRequest request) throws Exception {
        FlightInstanceResponse flightInstanceResponse = flightOpsClient.getFlightInstanceById(request.getFlightInstanceId(), null);
        if (flightInstanceResponse == null) {
            throw new Exception("Flight instance not found.");
        }
        if (flightInstanceResponse.getDepartureDateTime() != null
                && flightInstanceResponse.getDepartureDateTime().isBefore(LocalDateTime.now())) {
            throw new Exception("Cannot create payment order because this flight has already departed.");
        }

        PricingQuote quote = pricingDelegate.fetchPrice(request.getFlightInstanceId(), request.getSeatClass(), flightInstanceResponse);
        double ancillaryTotal = (request.getAncillaryPrice() != null && request.getAncillaryPrice() > 0)
                ? request.getAncillaryPrice()
                : 0.0;
        double totalPrice = (quote.getFinalPrice() * request.getPassengerCount()) + ancillaryTotal;
        if (totalPrice <= 0) {
            throw new Exception("Invalid fare total for payment order.");
        }

        // Razorpay limits receipt length to 40 chars
        String receipt = "rcpt_" + userId + "_" + (System.currentTimeMillis() % 1_000_000_000L);
        String orderId = razorpayService.createOrder(totalPrice, receipt);

        return PaymentOrderResponse.builder()
                .orderId(orderId)
                .amountInPaise(Math.round(totalPrice * 100))
                .currency(razorpayService.getCurrency())
                .keyId(razorpayService.getKeyId())
                .build();
    }

    @Transactional(rollbackOn = Exception.class)
    public BookingResponse confirmBooking(Long userId, BookingRequest request) throws Exception {
        int passengerCount = request.getPassengers().size();
        
        // 1. Validate Seats Available overall (sanity check)
        FlightInstanceResponse flightInstanceResponse = flightOpsClient.getFlightInstanceById(request.getFlightInstanceId(), null);
        if (flightInstanceResponse != null && flightInstanceResponse.getDepartureDateTime() != null && flightInstanceResponse.getDepartureDateTime().isBefore(LocalDateTime.now())) {
            throw new Exception("Cannot book this flight because it has already departed.");
        }
        Long airlineId = flightInstanceResponse != null ? flightInstanceResponse.getAirlineId() : null;

        // 2. Fetch Pricing
        PricingQuote quote = pricingDelegate.fetchPrice(request.getFlightInstanceId(), request.getSeatClass(), flightInstanceResponse);
        double ancillaryTotal = (request.getAncillaryPrice() != null && request.getAncillaryPrice() > 0) ? request.getAncillaryPrice() : 0.0;
        double totalPrice = (quote.getFinalPrice() * passengerCount) + ancillaryTotal;

        // 3. Payment Verification & Processing
        String paymentMethod = (request.getPaymentMethod() != null && !request.getPaymentMethod().isBlank())
                ? request.getPaymentMethod().toUpperCase()
                : "SANDBOX";

        if (!List.of("RAZORPAY", "SANDBOX", "CARD", "UPI", "STRIPE").contains(paymentMethod)) {
            throw new Exception("Unsupported payment method: " + paymentMethod);
        }
        if (totalPrice <= 0) {
            throw new Exception("Payment rejected: Invalid total fare amount (" + totalPrice + ").");
        }
        boolean isRazorpay = "RAZORPAY".equals(paymentMethod);
        String orderId = null;
        String transactionId;
        if (isRazorpay) {
            if (request.getRazorpayOrderId() == null || request.getRazorpayOrderId().isBlank()
                    || request.getRazorpayPaymentId() == null || request.getRazorpayPaymentId().isBlank()
                    || request.getRazorpaySignature() == null || request.getRazorpaySignature().isBlank()) {
                throw new Exception("Missing Razorpay payment verification details.");
            }
            if (bookingRepository.existsByPaymentTransactionId(request.getRazorpayPaymentId())) {
                throw new Exception("This payment has already been processed.");
            }
            boolean valid = razorpayService.verifySignature(
                    request.getRazorpayOrderId(),
                    request.getRazorpayPaymentId(),
                    request.getRazorpaySignature()
            );
            if (!valid) {
                throw new Exception("Payment signature verification failed. Booking rejected.");
            }
            orderId = request.getRazorpayOrderId();
            transactionId = request.getRazorpayPaymentId();
        } else {
            transactionId = (request.getPaymentTransactionId() != null && !request.getPaymentTransactionId().isBlank())
                    ? request.getPaymentTransactionId()
                    : "TXN-" + paymentMethod + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();
        }


        log.info("Payment verified successfully for user {} via {} [Transaction ID: {}, Amount: ₹{}]",
                userId, paymentMethod, transactionId, totalPrice);

        // 4. SAGA STEP 1: Hard Lock the Seats in MySQL with Compensating Rollback (+ Razorpay Refund if needed)
        List<Long> lockedSeatIds = new ArrayList<>();
        try {
            for (var p : request.getPassengers()) {
                flightOpsClient.reserveSeat(p.getSeatId());
                lockedSeatIds.add(p.getSeatId());
            }
        } catch (Exception e) {
            log.error("Failed while reserving seats. Triggering Saga compensation rollback for seats: {}", lockedSeatIds, e);
            for (Long seatId : lockedSeatIds) {
                try {
                    flightOpsClient.releaseSeat(seatId);
                } catch (Exception releaseEx) {
                    log.error("Saga Compensation failed to release seatId {}: {}", seatId, releaseEx.getMessage());
                }
            }
            if (isRazorpay) {
                razorpayService.refundPayment(transactionId, totalPrice);
            }
            throw new RuntimeException("Failed to lock seat: " + e.getMessage(), e);
        }

        Booking savedBooking;
        try {
            // 5. Create Booking Entity
            Booking booking = Booking.builder()
                    .userId(userId)
                    .airlineId(airlineId)
                    .flightInstanceId(request.getFlightInstanceId())
                    .seatClass(request.getSeatClass())
                    .totalPrice(totalPrice)
                    .status("CONFIRMED")
                    .paymentMethod(paymentMethod)
                    .paymentOrderId(orderId)
                    .paymentTransactionId(transactionId)
                    .paymentStatus("SUCCESS")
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

            // 7. Save to Database
            savedBooking = bookingRepository.save(booking);

            // 8. Cleanup Redis Holds
            request.getPassengers().forEach(p -> {
                redisLockService.forceReleaseTemporaryHold(request.getFlightInstanceId(), p.getSeatId());
            });

            // 9. TRANSACTIONAL OUTBOX: Save the Event to MySQL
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

        } catch (Exception e) {
            log.error("Failed during booking persistence or outbox. Compensating remote seat locks: {}", lockedSeatIds, e);
            for (Long seatId : lockedSeatIds) {
                try {
                    flightOpsClient.releaseSeat(seatId);
                } catch (Exception releaseEx) {
                    log.error("Saga Compensation failed to release seatId {}: {}", seatId, releaseEx.getMessage());
                }
            }
            if (isRazorpay) {
                razorpayService.refundPayment(transactionId, totalPrice);
            }
            throw e;
        }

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

    @Transactional(rollbackOn = Exception.class)
    public BookingResponse cancelBooking(Long id, Long userId) throws Exception {
        Booking booking = bookingRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new Exception("Booking not found with ID: " + id));
        return processCancellation(booking);
    }

    @Transactional(rollbackOn = Exception.class)
    public BookingResponse cancelBookingByReference(String bookingReference, String lastName) throws Exception {
        Booking booking = bookingRepository.findByBookingReference(bookingReference)
                .orElseThrow(() -> new Exception("Booking not found with reference: " + bookingReference));

        if (lastName != null && !lastName.trim().isEmpty()) {
            boolean matches = booking.getPassengers() != null && booking.getPassengers().stream()
                    .anyMatch(p -> p.getLastName() != null && p.getLastName().equalsIgnoreCase(lastName.trim()));
            if (!matches) {
                throw new Exception("Passenger verification failed. Last name does not match booking records.");
            }
        }
        return processCancellation(booking);
    }

    private BookingResponse processCancellation(Booking booking) throws Exception {
        if ("CANCELLED".equalsIgnoreCase(booking.getStatus())) {
            throw new Exception("This booking has already been cancelled.");
        }

        // Validate flight has not already departed
        FlightInstanceResponse flightInstanceResponse = null;
        try {
            flightInstanceResponse = flightOpsClient.getFlightInstanceById(booking.getFlightInstanceId(), null);
        } catch (Exception e) {
            log.warn("Could not fetch flight instance {} for booking {}", booking.getFlightInstanceId(), booking.getId(), e);
        }

        if (flightInstanceResponse != null && flightInstanceResponse.getDepartureDateTime() != null) {
            if (flightInstanceResponse.getDepartureDateTime().isBefore(LocalDateTime.now())) {
                throw new Exception("Cannot cancel booking because the flight has already departed.");
            }
        }

        // Issue Razorpay refund only after validating booking state & departure time
        if ("RAZORPAY".equalsIgnoreCase(booking.getPaymentMethod()) && booking.getPaymentTransactionId() != null) {
            String refundId = razorpayService.refundPayment(booking.getPaymentTransactionId(), booking.getTotalPrice());
            if (refundId == null) {
                throw new Exception("Failed to initiate Razorpay refund. Please try again.");
            }
            log.info("Razorpay refund {} issued for cancelled booking {}", refundId, booking.getBookingReference());
        }

        // Release seats in flight-ops-service
        if (booking.getPassengers() != null) {
            for (Passenger p : booking.getPassengers()) {
                if (p.getSeatId() != null) {
                    try {
                        flightOpsClient.releaseSeat(p.getSeatId());
                        log.info("Released seatId {} for cancelled booking {}", p.getSeatId(), booking.getBookingReference());
                    } catch (Exception e) {
                        log.error("Failed to release seatId {} during booking cancellation: {}", p.getSeatId(), e.getMessage());
                    }
                }
            }
        }

        // Mark as CANCELLED and update payment status to REFUNDED
        booking.setStatus("CANCELLED");
        booking.setPaymentStatus("REFUNDED");
        Booking updatedBooking = bookingRepository.save(booking);

        // Record Transactional Outbox Event for Notification / Async consumers
        try {
            Map<String, Object> cancelPayload = new HashMap<>();
            cancelPayload.put("bookingReference", updatedBooking.getBookingReference());
            cancelPayload.put("userId", updatedBooking.getUserId());
            cancelPayload.put("flightInstanceId", updatedBooking.getFlightInstanceId());
            cancelPayload.put("status", "CANCELLED");
            cancelPayload.put("cancelledAt", LocalDateTime.now().toString());

            OutboxEvent outboxEvent = OutboxEvent.builder()
                    .aggregateType("booking-events")
                    .aggregateId(updatedBooking.getBookingReference())
                    .payload(objectMapper.writeValueAsString(cancelPayload))
                    .createdAt(LocalDateTime.now())
                    .processed(false)
                    .build();

            outboxEventRepository.save(outboxEvent);
        } catch (Exception e) {
            log.error("Failed to record cancellation event in outbox for booking {}", updatedBooking.getBookingReference(), e);
        }

        return mapToBookingResponse(updatedBooking, flightInstanceResponse);
    }

    private BookingResponse mapToBookingResponse(Booking booking) {
        FlightInstanceResponse flightInstance = null;
        try {
            flightInstance = flightOpsClient.getFlightInstanceById(booking.getFlightInstanceId(), null);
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
                .airlineId(booking.getAirlineId())
                .flightInstanceId(booking.getFlightInstanceId())
                .seatClass(booking.getSeatClass())
                .totalPrice(booking.getTotalPrice())
                .status(booking.getStatus())
                .paymentMethod(booking.getPaymentMethod())
                .paymentTransactionId(booking.getPaymentTransactionId())
                .paymentStatus(booking.getPaymentStatus())
                .passengers(booking.getPassengers())
                .flightInstance(flightInstance)
                .paymentOrderId(booking.getPaymentOrderId())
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

    public List<BookingResponse> getRecentBookingsByAirline(Long airlineId) {
        if (airlineId == null) {
            return getRecentBookings();
        }
        return bookingRepository.findTop10ByAirlineIdOrderByIdDesc(airlineId)
                .stream()
                .map(this::mapToBookingResponse)
                .toList();
    }

    public Map<String, Object> getBookingStatsByAirline(Long airlineId) {
        if (airlineId == null) {
            return getBookingStats();
        }
        Map<String, Object> stats = new HashMap<>();
        Double revenue = bookingRepository.sumConfirmedRevenueByAirline(airlineId);
        long activeBookings = bookingRepository.countByStatusAndAirlineId("CONFIRMED", airlineId);
        long totalBookings = bookingRepository.countByAirlineId(airlineId);
        stats.put("totalRevenue", revenue != null ? revenue : 0.0);
        stats.put("activeBookings", activeBookings);
        stats.put("totalBookings", totalBookings);
        return stats;
    }
    public java.util.Set<Long> getHeldSeats(Long flightInstanceId) {
        return redisLockService.getHeldSeatIdsForFlight(flightInstanceId);
    }
}
