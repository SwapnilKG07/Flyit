package com.flyit.service.impl;

import com.flyit.client.AirlineClient;
import com.flyit.client.AirportClient;
import com.flyit.enums.FlightStatus;
import com.flyit.mapper.FlightMapper;
import com.flyit.model.Flight;
import com.flyit.payload.request.FlightRequest;
import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.AirlineResponse;
import com.flyit.payload.response.AirportResponse;
import com.flyit.payload.response.FlightResponse;
import com.flyit.repository.FlightRepository;
import com.flyit.service.FlightService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestHeader;


@Service
@RequiredArgsConstructor
public class FlightServiceImpl implements FlightService {

    private final FlightRepository flightRepository;
    private final AirlineClient airlineClient;
    private  final AirportClient airportClient;

    @Override
    public FlightResponse createFlight(FlightRequest flightRequest, Long userId) throws Exception {
        AirlineResponse airlineResponse = airlineClient.getAirlineByOwner(userId);
        if(airlineResponse ==null){
            throw new Exception("Airline does not exists with this user.");
        }
        AircraftResponse aircraftResponse=airlineClient.getAircraftById(flightRequest.getAircraftId());
        if(aircraftResponse ==null){
            throw new Exception("Aircraft does not exists with provided aircraft id.");
        }
        AirportResponse departureAirport=airportClient.getAirportById(flightRequest.getDepartureAirportId());
        if(departureAirport ==null){
            throw new Exception("Departure airport does not exists with provided departure airport id.");
        }

        AirportResponse arrivalAirport=airportClient.getAirportById(flightRequest.getArrivalAirportId());
        if(arrivalAirport ==null){
            throw new Exception("Arrival airport does not exists with provided arrival airport id.");
        }

        if(flightRepository.existsByFlightNumber(flightRequest.getFlightNumber())){
            throw new Exception("Flight with flight number already exists");
        }
        Flight flight= FlightMapper.toEntity(flightRequest);
        flight.setAirlineId(airlineResponse.getId());
        Flight saved=flightRepository.save(flight);
        return FlightMapper.toResponse(saved,aircraftResponse,airlineResponse,departureAirport,arrivalAirport);
    }

    @Override
    public Page<FlightResponse> getFlightsByAirline( @RequestHeader("X-User-Id") Long userId,
                                                    Long departureAirportId,
                                                    Long arrivalAirportId,
                                                    Pageable pageable) throws Exception {
        AirlineResponse airlineResponse = airlineClient.getAirlineByOwner(userId);
        if(airlineResponse ==null){
            throw new Exception("Airline does not exists with this user.");
        }

        return flightRepository.findByAirlineId(airlineResponse.getId(),departureAirportId,arrivalAirportId,pageable).map(flight->{
            try{
                AircraftResponse aircraftResponse=airlineClient.getAircraftById(flight.getAircraftId());
                if(aircraftResponse ==null){
                    throw new Exception("Aircraft does not exists with provided aircraft id.");
                }

                AirportResponse departureAirport=airportClient.getAirportById(flight.getDepartureAirportId());
                if(departureAirport ==null){
                    throw new Exception("Departure airport does not exists with provided departure airport id.");
                }

                AirportResponse arrivalAirport=airportClient.getAirportById(flight.getArrivalAirportId());
                if(arrivalAirport ==null){
                    throw new Exception("Arrival airport does not exists with provided arrival airport id.");
                }

             return  FlightMapper.toResponse(flight,aircraftResponse,airlineResponse,departureAirport,arrivalAirport);
            }catch (Exception e){
                throw  new RuntimeException(e);
            }
        });
    }

    @Override
    public FlightResponse getFlightById(Long id,Long userId) throws Exception {
        AirlineResponse airlineResponse = airlineClient.getAirlineByOwner(userId);
        if(airlineResponse ==null){
            throw new Exception("Airline does not exists with this user.");
        }

        Flight flight=flightRepository.findById(id).orElseThrow(()->new Exception("Flight not found with id"));
        AircraftResponse aircraftResponse=airlineClient.getAircraftById(flight.getAircraftId());
        if(aircraftResponse ==null){
            throw new Exception("Aircraft does not exists with provided aircraft id.");
        }

        AirportResponse departureAirport=airportClient.getAirportById(flight.getDepartureAirportId());
        if(departureAirport ==null){
            throw new Exception("Departure airport does not exists with provided departure airport id.");
        }

        AirportResponse arrivalAirport=airportClient.getAirportById(flight.getArrivalAirportId());
        if(arrivalAirport ==null){
            throw new Exception("Arrival airport does not exists with provided arrival airport id.");
        }

        return  FlightMapper.toResponse(flight,aircraftResponse,airlineResponse,departureAirport,arrivalAirport);
    }

    @Override
    public FlightResponse updateFlight(Long id, FlightRequest flightRequest,Long userId) throws Exception {
        AirlineResponse airlineResponse = airlineClient.getAirlineByOwner(userId);
        if(airlineResponse ==null){
            throw new Exception("Airline does not exists with this user.");
        }
        Flight exising=flightRepository.findById(id).orElseThrow(()->new Exception("Flight not found with id"));
        if(
                flightRequest.getFlightNumber()!=null &&
                flightRepository.existsByFlightNumberAndIdNot(flightRequest.getFlightNumber(),exising.getId())){
            throw new Exception("Flight with flight number already exists");
        }

        FlightMapper.updateEntity(flightRequest,exising);
        Flight updated=flightRepository.save(exising);
        AircraftResponse aircraftResponse=airlineClient.getAircraftById(updated.getAircraftId());
        if(aircraftResponse ==null){
            throw new Exception("Aircraft does not exists with provided aircraft id.");
        }

        AirportResponse departureAirport=airportClient.getAirportById(updated.getDepartureAirportId());
        if(departureAirport ==null){
            throw new Exception("Departure airport does not exists with provided departure airport id.");
        }

        AirportResponse arrivalAirport=airportClient.getAirportById(updated.getArrivalAirportId());
        if(arrivalAirport ==null){
            throw new Exception("Arrival airport does not exists with provided arrival airport id.");
        }

        return  FlightMapper.toResponse(updated,aircraftResponse,airlineResponse,departureAirport,arrivalAirport);
    }

    @Override
    public void deleteFlight(Long userId, Long id) throws Exception {
        AirlineResponse airlineResponse = airlineClient.getAirlineByOwner(userId);
        if(airlineResponse ==null){
            throw new Exception("Airline does not exists with this user.");
        }

        Flight exising=flightRepository.findByIdAndAirlineId(id,airlineResponse.getId());
        if(exising==null){
           throw  new Exception("Flight not found with id and airline");
        }
        flightRepository.delete(exising);
    }

    @Override
    public FlightResponse changeStatus(Long userId,Long id, FlightStatus status) throws Exception {
        AirlineResponse airlineResponse = airlineClient.getAirlineByOwner(userId);
        if(airlineResponse ==null){
            throw new Exception("Airline does not exists with this user.");
        }
        Flight exising=flightRepository.findByIdAndAirlineId(id,airlineResponse.getId());
        if(exising==null){
            throw  new Exception("Flight not found with id and airline");
        }
        exising.setFlightStatus(status);
        Flight updated=flightRepository.save(exising);
        AircraftResponse aircraftResponse=airlineClient.getAircraftById(updated.getAircraftId());
        if(aircraftResponse ==null){
            throw new Exception("Aircraft does not exists with provided aircraft id.");
        }
        AirportResponse departureAirport=airportClient.getAirportById(updated.getDepartureAirportId());
        if(departureAirport ==null){
            throw new Exception("Departure airport does not exists with provided departure airport id.");
        }

        AirportResponse arrivalAirport=airportClient.getAirportById(updated.getArrivalAirportId());
        if(arrivalAirport ==null){
            throw new Exception("Arrival airport does not exists with provided arrival airport id.");
        }

        return  FlightMapper.toResponse(updated,aircraftResponse,airlineResponse,departureAirport,arrivalAirport);

    }
}
