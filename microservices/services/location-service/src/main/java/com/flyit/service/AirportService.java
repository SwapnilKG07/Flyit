package com.flyit.service;

import com.flyit.payload.request.AirportRequest;
import com.flyit.payload.response.AirportResponse;

import java.util.List;

public interface AirportService {

    AirportResponse createAirport(AirportRequest airportRequest) throws Exception;

    AirportResponse getAirportById(Long Id) throws Exception;

    List<AirportResponse>getAllAirports();

    AirportResponse updateAirport(Long Id,AirportRequest airportRequest) throws Exception;

    void deleteAirport(Long id) throws Exception;

    List<AirportResponse> getAirportByCityId(Long cityId);

}
