package com.flyit.service.impl;

import com.flyit.mapper.AirportMapper;
import com.flyit.model.Airport;
import com.flyit.model.City;
import com.flyit.payload.request.AirportRequest;
import com.flyit.payload.response.AirportResponse;
import com.flyit.repository.AirportRepository;
import com.flyit.repository.CityRepository;
import com.flyit.service.AirportService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AirportServiceImpl implements AirportService {

    private final AirportRepository airportRepository;
    private final CityRepository cityRepository;

    @Override
    public AirportResponse createAirport(AirportRequest airportRequest) throws Exception {
        if (airportRepository.findByIataCode((airportRequest.getIataCode())).isPresent()) {
            throw new Exception("Airport wiht IATA code already exists");
        }
        City city = cityRepository.findById(airportRequest.getCityId()).orElseThrow(() -> new Exception("City not found"));

        Airport airport = AirportMapper.toEntity(airportRequest);
        airport.setCity(city);

        Airport savedAirport = airportRepository.save(airport);

        return AirportMapper.toResponse(savedAirport);
    }

    @Override
    public AirportResponse getAirportById(Long Id) throws Exception {
        Airport airport = airportRepository.findById(Id).orElseThrow(() -> new Exception("Airport not exists"));
        return AirportMapper.toResponse(airport);
    }

    @Override
    public List<AirportResponse> getAllAirports() {
        return airportRepository.findAll().stream().map(AirportMapper::toResponse).collect(Collectors.toList());
    }

    @Override
    public AirportResponse updateAirport(Long Id, AirportRequest airportRequest) throws Exception {
        Airport airport = airportRepository.findById(Id).orElseThrow(() -> new Exception("Airport does not exists with id: " + Id));
        if (airportRequest.getIataCode() != null && !airport.getIataCode().equals(airportRequest.getIataCode()) && airportRepository.findByIataCode(airportRequest.getIataCode()).isPresent()) {
            throw new Exception("Airport with IATA code already exists");
        }
        AirportMapper.updateEntity(airportRequest, airport);
        return AirportMapper.toResponse(airportRepository.save(airport));
    }

    @Override
    public void deleteAirport(Long id) throws Exception {
        Airport airport = airportRepository.findById(id).orElseThrow(() -> new Exception("Airport does not exists with id: " + id));
        airportRepository.delete(airport);
    }

    @Override
    public List<AirportResponse> getAirportByCityId(Long cityId) {
        return airportRepository.findByCityId(cityId).stream().map(AirportMapper::toResponse).collect(Collectors.toList());
    }
}
