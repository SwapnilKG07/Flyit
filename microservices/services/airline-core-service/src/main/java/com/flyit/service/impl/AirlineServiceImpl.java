package com.flyit.service.impl;

import com.flyit.enums.AirlineStatus;
import com.flyit.mapper.AirlineMapper;
import com.flyit.model.Airline;
import com.flyit.payload.request.AirlineRequest;
import com.flyit.payload.response.AirlineDropdown;
import com.flyit.payload.response.AirlineResponse;
import com.flyit.repository.AirlineRepository;
import com.flyit.service.AirlineService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AirlineServiceImpl implements AirlineService {
    private final AirlineRepository repository;

    @Override
    public AirlineResponse createAirline(AirlineRequest airlineRequest, Long ownerId) {
        Airline airline = AirlineMapper.toEntity(airlineRequest, ownerId);

        return AirlineMapper.toResponse(repository.save(airline));
    }

    @Override
    public AirlineResponse getAirlineByOwner(Long ownerId) throws Exception {
        Airline airline = repository.findFirstByOwnerId(ownerId).orElseThrow(
                () -> new Exception("Airline not found with owner id " + ownerId)
        );
        return AirlineMapper.toResponse(airline);
    }

    @Override
    public AirlineResponse updateAirline(AirlineRequest airlineRequest, Long ownerId) throws Exception {
        Airline airline = repository.findFirstByOwnerId(ownerId).orElseThrow(
                () -> new Exception("Airline not found with owner id " + ownerId)
        );
        AirlineMapper.updateEntity(airline, airlineRequest);
        Airline updatedAirline = repository.save(airline);

        return AirlineMapper.toResponse(updatedAirline);
    }

    @Override
    public AirlineResponse getAirlineById(Long id) throws Exception {
        Airline airline = repository.findById(id).orElseThrow(
                () -> new Exception("Airline not found with id " + id)
        );
        return AirlineMapper.toResponse(airline);
    }

    @Override
    public Page<AirlineResponse> getAllAirlines(Pageable pageable) {
        return repository.findAll(pageable).map(AirlineMapper::toResponse);
    }

    @Override
    public void deleteAirline(Long Id, Long ownerId) throws Exception {
        Airline airline = repository.findFirstByOwnerId(ownerId).orElseThrow(
                () -> new Exception("Airline not found with owner id " + ownerId)
        );
        repository.delete(airline);
    }

    @Override
    public AirlineResponse changeStatusByAdmin(Long airlineId, AirlineStatus airlineStatus) throws Exception {
        Airline airline = repository.findById(airlineId).orElseThrow(
                () -> new Exception("Airline not found with id " + airlineId)
        );
        airline.setStatus(airlineStatus);
        Airline updatedAirline = repository.save(airline);
        return AirlineMapper.toResponse(updatedAirline);
    }

    @Override
    public List<AirlineDropdown> getAirlineDropdown() {
        return repository.findByStatus(AirlineStatus.ACTIVE)
                .stream()
                .map(a -> AirlineDropdown.builder().id(a.getId())
                        .name(a.getName())
                        .iataCode(a.getIataCode())
                        .icaoCode(a.getIcaoCode())
                        .logoUrl(a.getLogoUrl()).build()).toList();

    }
}
