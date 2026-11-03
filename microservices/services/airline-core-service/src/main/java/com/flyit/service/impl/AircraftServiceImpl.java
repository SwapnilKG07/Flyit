package com.flyit.service.impl;

import com.flyit.client.AirportClient;
import com.flyit.mapper.AircraftMapper;
import com.flyit.model.Aircraft;
import com.flyit.model.AircraftDeck;
import com.flyit.model.Airline;
import com.flyit.payload.request.AircraftRequest;
import com.flyit.payload.request.SeatMapRequest;
import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.AirportResponse;
import com.flyit.payload.response.SeatMapResponse;
import com.flyit.repository.AircraftRepository;
import com.flyit.repository.AirlineRepository;
import com.flyit.service.AircraftService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AircraftServiceImpl implements AircraftService {
    private final AircraftRepository aircraftRepository;
    private final AirlineRepository airlineRepository;
    private final AirportClient airportClient;

    @Override
    public AircraftResponse createAircraft(AircraftRequest request, Long ownerId) throws Exception {
        Airline airline = airlineRepository.findFirstByOwnerId(ownerId).orElseThrow(() -> new Exception("Airline does not exists"));
        Aircraft aircraft = AircraftMapper.toEntity(request, airline);
        if (aircraftRepository.existsByCode(aircraft.getCode())) {
            throw new Exception("Code already exists with another aircraft");
        }
        if (aircraft.getSeatingCapacity() < aircraft.getTotalSeats()) {
            throw new Exception("Seating capacity cannot exceed total seats");
        }
        AirportResponse airportResponse = airportClient.getAirportById(aircraft.getCurrentAirportId());

        return AircraftMapper.toResponse(aircraftRepository.save(aircraft), airportResponse);
    }

    @Override
    public AircraftResponse getById(Long id) throws Exception {
        Aircraft aircraft = aircraftRepository.findById(id).orElseThrow(() -> new Exception("Aircraft not exists with id"));
        AirportResponse airportResponse = airportClient.getAirportById(aircraft.getCurrentAirportId());

        return AircraftMapper.toResponse(aircraft, airportResponse);
    }

    @Override
    public List<AircraftResponse> listAllAircraftByOwner(Long ownerId) throws Exception {
        Airline airline = airlineRepository.findFirstByOwnerId(ownerId).orElseThrow(() -> new Exception("Airline does not exists"));
        return aircraftRepository.findByAirlineId(airline.getId()).stream().map(aircraft -> {
            AirportResponse airportResponse = airportClient.getAirportById(aircraft.getCurrentAirportId());
            return AircraftMapper.toResponse(aircraft, airportResponse);
        }).toList();
    }

    @Override
    public AircraftResponse updateAircraft(AircraftRequest request, Long ownerId, Long id) throws Exception {
        Airline airline = airlineRepository.findFirstByOwnerId(ownerId).orElseThrow(() -> new Exception("Airline does not exists"));
        Aircraft aircraft = aircraftRepository.findByIdAndAirlineId(id, airline.getId());
        if (aircraft == null) {
            throw new Exception("Aircraft not exists with id");
        }

        // Check code uniqueness BEFORE mutating the aircraft entity
        if (request.getCode() != null && !request.getCode().equalsIgnoreCase(aircraft.getCode())) {
            if (aircraftRepository.existsByCodeAndIdNot(request.getCode(), id)) {
                throw new Exception("Code already exists with another aircraft");
            }
        }

        AircraftMapper.updateEntity(aircraft, request, airline);
        if (aircraft.getSeatingCapacity() < aircraft.getTotalSeats()) {
            throw new Exception("Seating capacity cannot exceed total seats");
        }

        AirportResponse airportResponse = airportClient.getAirportById(aircraft.getCurrentAirportId());

        return AircraftMapper.toResponse(aircraftRepository.save(aircraft), airportResponse);
    }

    @Override
    public void deleteAircraft(Long id, Long ownerId) throws Exception {
        Airline airline = airlineRepository.findFirstByOwnerId(ownerId).orElseThrow(() -> new Exception("Airline does not exists"));
        Aircraft aircraft = aircraftRepository.findByIdAndAirlineId(id, airline.getId());
        if (aircraft == null) {
            throw new Exception("Aircraft not exists with id");
        }
        aircraftRepository.delete(aircraft);
    }

    @Override
    public SeatMapResponse getAircraftSeatMap(Long id, Long ownerId) throws Exception {
        Airline airline = airlineRepository.findFirstByOwnerId(ownerId).orElseThrow(() -> new Exception("Airline does not exists"));
        Aircraft aircraft = aircraftRepository.findByIdAndAirlineId(id, airline.getId());
        if (aircraft == null) {
            throw new Exception("Aircraft not exists with id");
        }
        return AircraftMapper.toSeatMapResponse(aircraft);
    }

    @Override
    public SeatMapResponse createSeatMap(SeatMapRequest request, Long ownerId, Long id) throws Exception {
        Airline airline = airlineRepository.findFirstByOwnerId(ownerId).orElseThrow(() -> new Exception("Airline does not exists"));
        Aircraft aircraft = aircraftRepository.findByIdAndAirlineId(id, airline.getId());
        if (aircraft == null) {
            throw new Exception("Aircraft not exists with id");
        }
        
        List<AircraftDeck> physicalDecks = AircraftMapper.toDeckEntities(request, aircraft);
        if (aircraft.getDecks() != null) {
            aircraft.getDecks().clear();
            aircraft.getDecks().addAll(physicalDecks);
        } else {
            aircraft.setDecks(physicalDecks);
        }
        
        // Dynamically calculate denormalized integer counters based on the physical seat map
        int economy = 0, premiumEconomy = 0, business = 0, firstClass = 0;
        
        for (AircraftDeck deck : physicalDecks) {
            if (deck.getCabins() != null) {
                for (com.flyit.model.AircraftCabin cabin : deck.getCabins()) {
                    int seatCount = 0;
                    if (cabin.getRows() != null) {
                        for (com.flyit.model.AircraftRow row : cabin.getRows()) {
                            if (row.getSeats() != null) {
                                seatCount += row.getSeats().size();
                            }
                        }
                    }
                    
                    String cabinName = cabin.getName().toLowerCase();
                    if (cabinName.contains("premium")) {
                        premiumEconomy += seatCount;
                    } else if (cabinName.contains("business")) {
                        business += seatCount;
                    } else if (cabinName.contains("first")) {
                        firstClass += seatCount;
                    } else {
                        // Default to economy if not explicitly named
                        economy += seatCount;
                    }
                }
            }
        }
        
        aircraft.setEconomySeats(economy);
        aircraft.setPremiumEconomySeats(premiumEconomy);
        aircraft.setBusinessSeats(business);
        aircraft.setFirstClassSeats(firstClass);
        aircraft.setSeatingCapacity(economy + premiumEconomy + business + firstClass);

        // Save it! Hibernate CascadeType.ALL will do all the heavy lifting!
        Aircraft saved = aircraftRepository.save(aircraft);
        return AircraftMapper.toSeatMapResponse(saved);
    }

}
