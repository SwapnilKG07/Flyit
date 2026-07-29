package com.flyit.service;

import com.flyit.enums.AirlineStatus;
import com.flyit.payload.request.AirlineRequest;
import com.flyit.payload.response.AirlineDropdown;
import com.flyit.payload.response.AirlineResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface AirlineService {

    AirlineResponse createAirline(AirlineRequest airlineRequest,Long ownerId);
    AirlineResponse getAirlineByOwner(Long ownerId) throws Exception;
    AirlineResponse updateAirline(AirlineRequest airlineRequest,Long ownerId) throws Exception;
    AirlineResponse getAirlineById(Long id) throws Exception;
    Page<AirlineResponse>getAllAirlines(Pageable pageable);
    void deleteAirline(Long Id,Long ownerId) throws Exception;

    AirlineResponse changeStatusByAdmin(Long airlineId, AirlineStatus airlineStatus) throws Exception;

    List<AirlineDropdown>getAirlineDropdown();


}
