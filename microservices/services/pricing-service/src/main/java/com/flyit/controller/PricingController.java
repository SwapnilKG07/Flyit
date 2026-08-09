package com.flyit.controller;

import com.flyit.payload.dto.PricingQuote;
import com.flyit.service.PricingServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pricing")
@RequiredArgsConstructor
public class PricingController {

    private final PricingServiceImpl pricingService;
    @GetMapping("/quote")
    public ResponseEntity<PricingQuote> getQuote(
            @RequestParam(name = "flightInstanceId") Long flightInstanceId,
            @RequestParam(name = "seatClass") String seatClass) throws Exception {
       return ResponseEntity.ok(pricingService.getQuote(flightInstanceId,seatClass));
    }

    @GetMapping("/quotes")
    public ResponseEntity<java.util.Map<String, PricingQuote>> getAllQuotes(
            @RequestParam(name = "flightInstanceId") Long flightInstanceId) throws Exception {
       return ResponseEntity.ok(pricingService.getAllQuotes(flightInstanceId));
    }
}