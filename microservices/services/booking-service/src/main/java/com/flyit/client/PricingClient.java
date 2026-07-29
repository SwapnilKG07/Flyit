package com.flyit.client;

import com.flyit.payload.dto.PricingQuote;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "PRICING-SERVICE")
public interface PricingClient {
    @GetMapping("api/pricing/quote")
    PricingQuote getQuote(
            @RequestParam(name = "flightInstanceId") Long flightInstanceId,
            @RequestParam(name = "seatClass") String seatClass);
}
