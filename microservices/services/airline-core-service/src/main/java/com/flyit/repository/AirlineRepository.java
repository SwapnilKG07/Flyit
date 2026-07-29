package com.flyit.repository;

import com.flyit.enums.AirlineStatus;
import com.flyit.model.Airline;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface AirlineRepository extends JpaRepository<Airline,Long> {

    Optional<Airline> findFirstByOwnerId(Long ownerId);
    List<Airline> findByStatus(AirlineStatus status);
}
