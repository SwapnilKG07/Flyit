package com.flyit.service;

import com.flyit.enums.FlightStatus;
import com.flyit.payload.request.FlightRequest;
import com.flyit.payload.response.FlightResponse;
import lombok.extern.java.Log;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.RequestHeader;


public interface FlightService {
    FlightResponse createFlight(FlightRequest flightRequest,Long userId) throws Exception;

    Page<FlightResponse> getFlightsByAirline(@RequestHeader("X-User-Id") Long userId, Long departureAirportId, Long arrivalAirportId, Pageable pageable) throws Exception;

    FlightResponse getFlightById(Long id,Long userId) throws Exception;

    FlightResponse updateFlight(Long id, FlightRequest flightRequest,Long userId) throws Exception;

    void deleteFlight(Long userId, Long id) throws Exception;

    FlightResponse changeStatus(Long userId,Long id, FlightStatus status) throws Exception;
}
