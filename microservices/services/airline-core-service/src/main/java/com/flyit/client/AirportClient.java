package com.flyit.client;

import com.flyit.payload.response.AirportResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "LOCATION-SERVICE")
public interface AirportClient {
    @GetMapping("/api/airports/{id}")
     AirportResponse getAirportById(@PathVariable(name = "id") Long id);
}
