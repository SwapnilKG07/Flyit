package com.flyit.repository;

import com.flyit.model.FlightInstance;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

public interface FlightInstanceRepository extends JpaRepository<FlightInstance,Long> {

    @Query("""
    select fi from FlightInstance fi where
        fi.airlineId=:airlineId 
        and (:departureAirportId is null  or fi.departureAirportId=:departureAirportId)
        and (:arrivalAirportId is null  or fi.arrivalAirportId=:arrivalAirportId)
        and (:flightId is null  or fi.flight.id=:flightId)
        and (:dayStart is null or fi.departureDateTime >=:dayStart)
        and (:dayEnd is null or fi.departureDateTime <:dayEnd)   
    order by fi.departureDateTime asc
    """)
    Page<FlightInstance> findByAirlineId(@Param("airlineId") Long airlineId,
                                         @Param("departureAirportId") Long departureAirportId,
                                         @Param("arrivalAirportId") Long arrivalAirportId,
                                         @Param("flightId") Long flightId,
                                         @Param("dayStart") LocalDateTime dayStart,
                                         @Param("dayEnd")LocalDateTime dayEnd,
                                         Pageable pageable);

    @Query("""
    select fi from FlightInstance fi where
        (:departureAirportId is null or fi.departureAirportId=:departureAirportId)
        and (:arrivalAirportId is null or fi.arrivalAirportId=:arrivalAirportId)
        and (:dayStart is null or fi.departureDateTime >=:dayStart)
        and (:dayEnd is null or fi.departureDateTime <=:dayEnd)   
    """)
    Page<FlightInstance> searchPublicFlights(
            @Param("departureAirportId") Long departureAirportId,
            @Param("arrivalAirportId") Long arrivalAirportId,
            @Param("dayStart") LocalDateTime dayStart,
            @Param("dayEnd") LocalDateTime dayEnd,
            Pageable pageable);

    @org.springframework.data.jpa.repository.Modifying
    @Query("UPDATE FlightInstance f SET f.availableSeats = f.availableSeats - :count WHERE f.id = :id AND f.availableSeats >= :count")
    int decrementAvailableSeats(@Param("id") Long id, @Param("count") int count);

    @org.springframework.data.jpa.repository.Modifying
    @Query("DELETE FROM FlightInstance f WHERE f.scheduleId = :scheduleId")
    void deleteByScheduleId(@Param("scheduleId") Long scheduleId);
    
    java.util.List<FlightInstance> findByScheduleId(Long scheduleId);
}

