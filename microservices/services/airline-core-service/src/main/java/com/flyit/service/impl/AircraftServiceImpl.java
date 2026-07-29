package com.flyit.service.impl;

import com.flyit.client.AirportClient;
import com.flyit.mapper.AircraftMapper;
import com.flyit.model.Aircraft;
import com.flyit.model.Airline;
import com.flyit.payload.request.AircraftRequest;
import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.AirportResponse;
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
            throw new Exception("Seating capacity cant't exceed to total seat");
        }
        AirportResponse airportResponse=airportClient.getAirportById(aircraft.getCurrentAirportId());

        return AircraftMapper.toResponse(aircraftRepository.save(aircraft),airportResponse);
    }

    @Override
    public AircraftResponse getById(Long id) throws Exception {
        Aircraft aircraft=aircraftRepository.findById(id).orElseThrow(() -> new Exception("Aircraft not exists with id"));
        AirportResponse airportResponse=airportClient.getAirportById(aircraft.getCurrentAirportId());

        return AircraftMapper.toResponse(aircraft,airportResponse);
    }

    @Override
    public List<AircraftResponse> listAllAircraftByOwner(Long ownerId) throws Exception {
        Airline airline = airlineRepository.findFirstByOwnerId(ownerId).orElseThrow(() -> new Exception("Airline does not exists"));
        return aircraftRepository.findByAirlineId(airline.getId()).stream().map(aircraft -> {
            AirportResponse airportResponse=airportClient.getAirportById(aircraft.getCurrentAirportId());
            return AircraftMapper.toResponse(aircraft,airportResponse);
        }).toList();
    }

    @Override
    public AircraftResponse updateAircraft(AircraftRequest request, Long ownerId,Long id) throws Exception {
        Airline airline = airlineRepository.findFirstByOwnerId(ownerId).orElseThrow(() -> new Exception("Airline does not exists"));
        Aircraft aircraft=aircraftRepository.findByIdAndAirlineId(id,airline.getId());
        if(aircraft==null){
            throw new Exception("Aircraft not exists with id");
        }
        AircraftMapper.updateEntity(aircraft,request,airline);
        if (aircraft.getSeatingCapacity() < aircraft.getTotalSeats()) {
            throw new Exception("Seating capacity cant't exceed to total seat");
        }
        if(request.getCode()!=null && !aircraft.getCode().equals(request.getCode())&&aircraftRepository.existsByCode(aircraft.getCode())){
            throw new Exception("Code already exists with another aircraft");
        }
        AirportResponse airportResponse=airportClient.getAirportById(aircraft.getCurrentAirportId());

        return AircraftMapper.toResponse(aircraftRepository.save(aircraft),airportResponse);
    }

    @Override
    public void deleteAircraft(Long id, Long ownerId) throws Exception {
        Airline airline = airlineRepository.findFirstByOwnerId(ownerId).orElseThrow(() -> new Exception("Airline does not exists"));
        Aircraft aircraft=aircraftRepository.findByIdAndAirlineId(id,airline.getId());
        if(aircraft==null){
            throw new Exception("Aircraft not exists with id");
        }
        aircraftRepository.delete(aircraft);
    }
}
