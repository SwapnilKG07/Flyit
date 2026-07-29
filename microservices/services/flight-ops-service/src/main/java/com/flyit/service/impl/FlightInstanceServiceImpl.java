package com.flyit.service.impl;


import com.flyit.client.AirportClient;
import com.flyit.mapper.FlightInstanceMapper;
import com.flyit.model.Flight;
import com.flyit.model.FlightInstance;
import com.flyit.payload.request.FlightInstanceRequest;
import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.AirlineResponse;
import com.flyit.payload.response.AirportResponse;
import com.flyit.payload.response.FlightInstanceResponse;
import com.flyit.repository.FlightInstanceRepository;
import com.flyit.repository.FlightRepository;
import com.flyit.service.FlightInstanceService;
import com.flyit.client.AirlineClient;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class FlightInstanceServiceImpl implements FlightInstanceService {
    private final FlightInstanceRepository flightInstanceRepository;
    private final FlightRepository flightRepository;
    private final AirlineClient airlineClient;
    private final AirportClient airportClient;

    @Override
    public FlightInstanceResponse createFlightInstance(Long userId, FlightInstanceRequest flightInstanceRequest) throws Exception {
        AirlineResponse airline = airlineClient.getAirlineByOwner(userId);
        if(airline==null){
            throw new Exception("Airline not found with given user id");
        }
        Flight flight = flightRepository.findById(flightInstanceRequest.getFlightId()).orElseThrow(
                () -> new Exception("Flight not found")
        );

        AirportResponse departureAirport=airportClient.getAirportById(flight.getDepartureAirportId());
        if(departureAirport==null){
            throw new Exception("Departure airport not found with given departure airport id");
        }

        AirportResponse arrivalAirport=airportClient.getAirportById(flight.getArrivalAirportId());
        if(arrivalAirport==null){
            throw new Exception("Arrival airport not found with given arrival airport id");
        }

        AircraftResponse aircraft= airlineClient.getAircraftById(flight.getAircraftId());
        if(aircraft==null){
            throw new Exception("Aircraft not found with associated flight");
        }

        FlightInstance flightInstance = FlightInstanceMapper.toEntity(flightInstanceRequest, flight);
        flightInstance.setTotalSeats((aircraft.getTotalSeats()));
        flightInstance.setAvailableSeats(aircraft.getTotalSeats());

        FlightInstance saved = flightInstanceRepository.save(flightInstance);

        //todo seat service : create seat instances

        return FlightInstanceMapper.toResponse(saved,aircraft,airline,departureAirport,arrivalAirport);
    }

    @Override
    public FlightInstanceResponse getFlightInstanceById(Long id,Long userId) throws Exception {
        AirlineResponse airline = airlineClient.getAirlineByOwner(userId);
        if(airline==null){
            throw new Exception("Airline not found with given user id");
        }

        FlightInstance flightInstance = flightInstanceRepository.findById(id).orElseThrow(
                () -> new Exception("Flight instance not found wth id " + id)
        );

        AircraftResponse aircraft= airlineClient.getAircraftById(flightInstance.getFlight().getAircraftId());
        if(aircraft==null){
            throw new Exception("Aircraft not found with associated flight");
        }

        AirportResponse departureAirport=airportClient.getAirportById(flightInstance.getDepartureAirportId());
        if(departureAirport==null){
            throw new Exception("Departure airport not found with given departure airport id");
        }

        AirportResponse arrivalAirport=airportClient.getAirportById(flightInstance.getArrivalAirportId());
        if(arrivalAirport==null){
            throw new Exception("Arrival airport not found with given arrival airport id");
        }
        return FlightInstanceMapper.toResponse(flightInstance,aircraft,airline,departureAirport,arrivalAirport);
    }

    @Override
    public Page<FlightInstanceResponse> getByAirlineId(Long userId,
                                                       Long departureAirportId,
                                                       Long arrivalAirportId,
                                                       Long flightId,
                                                       LocalDate onDate,
                                                       Pageable pageable) throws Exception {
        Long airlineId = airlineClient.getAirlineByOwner(userId).getId();
        LocalDateTime start = onDate != null ? onDate.atStartOfDay() : null;
        LocalDateTime end = onDate != null ? onDate.plusDays(1).atStartOfDay() : null;
        AirlineResponse airline = airlineClient.getAirlineByOwner(userId);
        if(airline==null){
            throw new Exception("Airline not found with given user id");
        }
        return flightInstanceRepository.findByAirlineId(
                airlineId, departureAirportId, arrivalAirportId, flightId, start, end, pageable
        ).map(fi->{
          try{
              AircraftResponse aircraft= airlineClient.getAircraftById(fi.getFlight().getAircraftId());
              if(aircraft==null){
                  throw new Exception("Aircraft not found with associated flight");
              }
              AirportResponse departureAirport=airportClient.getAirportById(fi.getDepartureAirportId());
              if(departureAirport==null){
                  throw new Exception("Departure airport not found with given departure airport id");
              }

              AirportResponse arrivalAirport=airportClient.getAirportById(fi.getArrivalAirportId());
              if(arrivalAirport==null){
                  throw new Exception("Arrival airport not found with given arrival airport id");
              }
              return FlightInstanceMapper.toResponse(fi,aircraft,airline,departureAirport,arrivalAirport);
          } catch (Exception e) {
              throw new RuntimeException(e);
          }
        });
    }

    @Override
    public FlightInstanceResponse updateFlightInstance(Long userId,Long id, FlightInstanceRequest request) throws Exception {
        AirlineResponse airline = airlineClient.getAirlineByOwner(userId);
        if(airline==null){
            throw new Exception("Airline not found with given user id");
        }
        FlightInstance existing=flightInstanceRepository.findById(id).orElseThrow(
                ()->new Exception("Flight instance not foud")
        );

        FlightInstanceMapper.updateEntity(request,existing);
        FlightInstance update=flightInstanceRepository.save(existing);
        AircraftResponse aircraft= airlineClient.getAircraftById(update.getFlight().getAircraftId());
        if(aircraft==null){
            throw new Exception("Aircraft not found with associated flight");
        }

        AirportResponse departureAirport=airportClient.getAirportById(update.getDepartureAirportId());
        if(departureAirport==null){
            throw new Exception("Departure airport not found with given departure airport id");
        }

        AirportResponse arrivalAirport=airportClient.getAirportById(update.getArrivalAirportId());
        if(arrivalAirport==null){
            throw new Exception("Arrival airport not found with given arrival airport id");
        }
        return FlightInstanceMapper.toResponse(update,aircraft,airline,departureAirport,arrivalAirport);
    }

    @Override
    public void deleteFlightInstance(Long id) throws Exception {
        FlightInstance existing=flightInstanceRepository.findById(id).orElseThrow(
                ()->new Exception("Flight instance not foud")
        );
        flightInstanceRepository.delete(existing);
    }

    @Override
    @Transactional
    public void deductSeats(Long id, int count) throws Exception {
        FlightInstance flightInstance = flightInstanceRepository.findById(id).orElseThrow(
                () -> new Exception("Flight instance not found with id " + id)
        );

        if (flightInstance.getAvailableSeats() < count) {
            throw new Exception("Not enough available seats!");
        }

        flightInstance.setAvailableSeats(flightInstance.getAvailableSeats() - count);
        flightInstanceRepository.save(flightInstance);
    }
}
