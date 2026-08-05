package com.flyit.repository;

import com.flyit.model.FlightSeat;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FlightSeatRepository extends JpaRepository<FlightSeat,Long> {
}
