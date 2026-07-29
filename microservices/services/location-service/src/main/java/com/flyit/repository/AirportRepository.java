package com.flyit.repository;

import com.flyit.model.Airport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;


@Repository
public interface AirportRepository extends JpaRepository<Airport,Long> {

     Optional<Airport> findByIataCode(String iataCode);

    public List<Airport> findByCityId(@Param("id") Long cityId);

}
