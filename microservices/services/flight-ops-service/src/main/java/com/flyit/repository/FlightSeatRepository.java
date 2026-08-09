package com.flyit.repository;

import com.flyit.model.FlightSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FlightSeatRepository extends JpaRepository<FlightSeat,Long> {

    // Fetch the ENTIRE seat map so the frontend can render the grid
    List<FlightSeat> findByFlightInstanceId(Long flightInstanceId);
}
