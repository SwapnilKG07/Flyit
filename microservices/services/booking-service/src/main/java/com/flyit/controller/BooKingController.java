package com.flyit.controller;

import com.flyit.model.Booking;
import com.flyit.payload.request.BookingRequest;
import com.flyit.payload.request.HoldRequest;
import com.flyit.service.BookingServiceImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

    @PostMapping("/confirm")
    public ResponseEntity<Booking> confirmBooking(
            @RequestHeader("X-User-Id") Long userId,
           @Valid @RequestBody BookingRequest request) throws Exception {
        return ResponseEntity.ok(bookingService.confirmBooking(userId, request));
    }
}
