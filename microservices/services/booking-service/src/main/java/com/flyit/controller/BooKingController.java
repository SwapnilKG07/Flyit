package com.flyit.controller;


import com.flyit.model.Booking;
import com.flyit.payload.request.BookingRequest;
import com.flyit.service.BookingServiceImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BooKingController {
    private final BookingServiceImpl bookingService;

    @PostMapping
    public ResponseEntity<Booking> createBooking(
            @RequestHeader("X-User-Id") Long userId,
           @Valid @RequestBody BookingRequest request) throws Exception {
        return ResponseEntity.ok(bookingService.createBooking(userId, request));
    }
}
