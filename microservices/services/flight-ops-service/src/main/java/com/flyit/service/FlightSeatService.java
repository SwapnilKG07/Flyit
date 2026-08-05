package com.flyit.service;

import com.flyit.model.FlightInstance;
import com.flyit.payload.response.FlightSeatResponse;
import com.flyit.payload.response.SeatMapResponse;

public interface FlightSeatService {
    public void generateSeatsForFlight(FlightInstance flightInstance, Long aircraftId, Long userId);
    public FlightSeatResponse reserveSeat(Long seatId) throws Exception;
}
