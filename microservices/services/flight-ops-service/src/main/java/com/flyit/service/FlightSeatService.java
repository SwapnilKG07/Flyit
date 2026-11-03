package com.flyit.service;

import com.flyit.model.FlightInstance;
import com.flyit.payload.response.FlightSeatResponse;
import java.util.List;

public interface FlightSeatService {
    public void generateSeatsForFlight(FlightInstance flightInstance, Long aircraftId, Long userId);
    public FlightSeatResponse reserveSeat(Long seatId) throws Exception;
    public FlightSeatResponse releaseSeat(Long seatId) throws Exception;
    public List<FlightSeatResponse> getSeatMap(Long flightInstanceId);
    void deleteSeatsByFlightInstance(Long flightInstanceId);
    void reaccomodateSeatsForAircraftSwap(FlightInstance flightInstance, Long newAircraftId, Long userId) throws Exception;
}
