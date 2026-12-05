package com.flyit.controller;

import com.flyit.payload.request.BookingRequest;
import com.flyit.payload.request.HoldRequest;
import com.flyit.payload.request.PaymentOrderRequest;
import com.flyit.payload.response.BookingResponse;
import com.flyit.payload.response.PaymentOrderResponse;
import com.flyit.service.BookingServiceImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {
    private final BookingServiceImpl bookingService;

    @PostMapping("/hold")
    public ResponseEntity<String> holdSeat(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody HoldRequest request) throws Exception {
        bookingService.holdSeat(request.getFlightInstanceId(), request.getSeatId(), String.valueOf(userId));
        return ResponseEntity.ok("Seat held successfully for 10 minutes. Proceed to checkout.");
    }

    @DeleteMapping("/hold")
    public ResponseEntity<String> releaseSeatHold(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam("flightInstanceId") Long flightInstanceId,
            @RequestParam("seatId") Long seatId) throws Exception {
        bookingService.releaseSeatHold(flightInstanceId, seatId, String.valueOf(userId));
        return ResponseEntity.ok("Seat hold released successfully.");
    }

    @PostMapping("/payment/create-order")
    public ResponseEntity<PaymentOrderResponse> createPaymentOrder(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody PaymentOrderRequest request) throws Exception {
        return ResponseEntity.ok(bookingService.createPaymentOrder(userId, request));
    }

    @PostMapping("/confirm")
    public ResponseEntity<BookingResponse> confirmBooking(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody BookingRequest request) throws Exception {
        return ResponseEntity.ok(bookingService.confirmBooking(userId, request));
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<List<BookingResponse>> getMyBookings(
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(bookingService.getBookingsByUserId(userId));
    }

    @GetMapping("/user")
    public ResponseEntity<List<BookingResponse>> getUserBookings(
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(bookingService.getBookingsByUserId(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingResponse> getBookingById(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable("id") Long id) throws Exception {
        return ResponseEntity.ok(bookingService.getBookingById(id, userId));
    }

    @GetMapping("/reference/{bookingReference}")
    public ResponseEntity<BookingResponse> getBookingByReference(
            @PathVariable("bookingReference") String bookingReference) throws Exception {
        return ResponseEntity.ok(bookingService.getBookingByReference(bookingReference));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable("id") Long id) throws Exception {
        return ResponseEntity.ok(bookingService.cancelBooking(id, userId));
    }

    @PutMapping("/reference/{bookingReference}/cancel")
    public ResponseEntity<BookingResponse> cancelBookingByReference(
            @PathVariable("bookingReference") String bookingReference,
            @RequestParam(value = "lastName", required = false) String lastName) throws Exception {
        return ResponseEntity.ok(bookingService.cancelBookingByReference(bookingReference, lastName));
    }

    @GetMapping("/recent")
    public ResponseEntity<List<BookingResponse>> getRecentBookings(
            @RequestParam(value = "airlineId", required = false) Long airlineId) {
        if (airlineId != null) {
            return ResponseEntity.ok(bookingService.getRecentBookingsByAirline(airlineId));
        }
        return ResponseEntity.ok(bookingService.getRecentBookings());
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getBookingStats(
            @RequestParam(value = "airlineId", required = false) Long airlineId) {
        if (airlineId != null) {
            return ResponseEntity.ok(bookingService.getBookingStatsByAirline(airlineId));
        }
        return ResponseEntity.ok(bookingService.getBookingStats());
    }
    @GetMapping("/holds/{flightInstanceId}")
    public ResponseEntity<java.util.Set<Long>> getHeldSeats(
            @PathVariable("flightInstanceId") Long flightInstanceId) {
        return ResponseEntity.ok(bookingService.getHeldSeats(flightInstanceId));
    }
}
