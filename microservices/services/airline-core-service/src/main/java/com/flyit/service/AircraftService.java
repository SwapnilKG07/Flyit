package com.flyit.service;

import com.flyit.model.Aircraft;
import com.flyit.payload.request.AircraftRequest;
import com.flyit.payload.request.SeatMapRequest;
import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.SeatMapResponse;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public interface AircraftService {

    AircraftResponse createAircraft(AircraftRequest request,Long ownerId) throws Exception;
    AircraftResponse getById(Long id) throws Exception;
    List<AircraftResponse> listAllAircraftByOwner(Long ownerId) throws Exception;
    AircraftResponse updateAircraft(AircraftRequest request,Long ownerId,Long id) throws Exception;

    void deleteAircraft(Long id,Long ownerId) throws Exception;
    SeatMapResponse getAircraftSeatMap(Long id, Long ownerId) throws Exception;

    SeatMapResponse createSeatMap(SeatMapRequest request,Long ownerId,Long id) throws Exception;
}
