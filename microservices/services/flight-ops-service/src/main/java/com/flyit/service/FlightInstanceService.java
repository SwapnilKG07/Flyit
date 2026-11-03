package com.flyit.service;


import com.flyit.model.FlightInstance;
import com.flyit.payload.request.FlightInstanceRequest;
import com.flyit.payload.response.FlightInstanceResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;

public interface FlightInstanceService {

    FlightInstanceResponse createFlightInstance(
            Long userId,
            FlightInstanceRequest flightInstanceRequest
    ) throws Exception;

    FlightInstanceResponse getFlightInstanceById(Long id,Long userId) throws Exception;

    Page<FlightInstanceResponse> getByAirlineId(Long userId,
                                                Long departureAirportId,
                                                Long arrivalAirportId,
                                                Long flightId,
                                                LocalDate onDate,
                                                Boolean upcomingOnly,
                                                Pageable pageable) throws Exception;
    FlightInstanceResponse updateFlightInstance(Long userId,Long id,FlightInstanceRequest request) throws Exception;

    void deleteFlightInstance(Long id) throws Exception;

    public void deductSeats(Long id, int count) throws Exception;

    Page<FlightInstanceResponse> searchPublicFlights(
            Long departureAirportId, 
            Long arrivalAirportId, 
            LocalDate onDate, 
            Pageable pageable) throws Exception;

    public FlightInstanceResponse assignAircraft(Long userId, Long instanceId, Long aircraftId) throws Exception;
}
