package com.flyit.service.impl;

import com.flyit.client.AirportClient;
import com.flyit.mapper.FlightInstanceMapper;
import com.flyit.model.Flight;
import com.flyit.model.FlightInstance;
import com.flyit.payload.request.FlightInstanceRequest;
import com.flyit.payload.response.*;
import com.flyit.repository.FlightInstanceRepository;
import com.flyit.repository.FlightRepository;
import com.flyit.service.FlightInstanceService;
import com.flyit.client.AirlineClient;
import com.flyit.service.FlightSeatService;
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
    private final FlightSeatService flightSeatService;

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

        FlightInstance flightInstance = FlightInstanceMapper.toEntity(flightInstanceRequest, flight);
        
        AircraftResponse aircraft = null;
        if (flightInstanceRequest.getAircraftId() != null) {
            aircraft = airlineClient.getAircraftById(flightInstanceRequest.getAircraftId());
            if (aircraft != null && !aircraft.getAirlineId().equals(airline.getId())) {
                throw new Exception("Unauthorized: Aircraft does not belong to your airline.");
            }
        }

        if (aircraft != null) {
            flightInstance.setTotalSeats(aircraft.getTotalSeats());
            flightInstance.setAvailableSeats(aircraft.getTotalSeats());
        } else {
            // No aircraft assigned yet (batch generation from schedule)
            flightInstance.setTotalSeats(0);
            flightInstance.setAvailableSeats(0);
        }

        FlightInstance saved = flightInstanceRepository.save(flightInstance);
        
        if (aircraft != null) {
            flightSeatService.generateSeatsForFlight(saved, aircraft.getId(), userId);
        }
        
        return FlightInstanceMapper.toResponse(saved,aircraft,airline,departureAirport,arrivalAirport);
    }

    @Override
    public FlightInstanceResponse getFlightInstanceById(Long id, Long userId) throws Exception {
        FlightInstance flightInstance = flightInstanceRepository.findById(id).orElseThrow(
                () -> new Exception("Flight instance not found with id " + id)
        );

        AirlineResponse airline = null;
        if (flightInstance.getFlight() != null && flightInstance.getFlight().getAirlineId() != null) {
            try {
                airline = airlineClient.getAirlineById(flightInstance.getFlight().getAirlineId());
            } catch (Exception ignored) {}
        }
        if (airline == null && userId != null) {
            try {
                airline = airlineClient.getAirlineByOwner(userId);
            } catch (Exception ignored) {}
        }
        if (airline == null) {
            throw new Exception("Airline not found for flight instance " + id);
        }

        AircraftResponse aircraft = null;
        if (flightInstance.getAircraftId() != null) {
            aircraft = airlineClient.getAircraftById(flightInstance.getAircraftId());
        }

        AirportResponse departureAirport = airportClient.getAirportById(flightInstance.getDepartureAirportId());
        if (departureAirport == null) {
            throw new Exception("Departure airport not found with given departure airport id");
        }

        AirportResponse arrivalAirport = airportClient.getAirportById(flightInstance.getArrivalAirportId());
        if (arrivalAirport == null) {
            throw new Exception("Arrival airport not found with given arrival airport id");
        }
        return FlightInstanceMapper.toResponse(flightInstance, aircraft, airline, departureAirport, arrivalAirport);
    }

    @Override
    public Page<FlightInstanceResponse> getByAirlineId(Long userId,
                                                       Long departureAirportId,
                                                       Long arrivalAirportId,
                                                       Long flightId,
                                                       LocalDate onDate,
                                                       Boolean upcomingOnly,
                                                       Pageable pageable) throws Exception {
        AirlineResponse airline = airlineClient.getAirlineByOwner(userId);
        if (airline == null) {
            throw new Exception("Airline not found with given user id");
        }
        Long airlineId = airline.getId();
        LocalDateTime start = null;
        LocalDateTime end = null;
        if (onDate != null) {
            start = onDate.atStartOfDay();
            end = onDate.plusDays(1).atStartOfDay();
        } else if (upcomingOnly == null || Boolean.TRUE.equals(upcomingOnly)) {
            // Default to upcoming instances from start of today when no specific date is provided
            start = LocalDate.now().atStartOfDay();
        }
        return flightInstanceRepository.findByAirlineId(
                airlineId, departureAirportId, arrivalAirportId, flightId, start, end, pageable
        ).map(fi->{
          try{
              AircraftResponse aircraft = null;
              if (fi.getAircraftId() != null) {
                  try {
                      aircraft = airlineClient.getAircraftById(fi.getAircraftId());
                  } catch (Exception ignored) {}
              }

              AirportResponse departureAirport = null;
              if (fi.getDepartureAirportId() != null) {
                  departureAirport = airportClient.getAirportById(fi.getDepartureAirportId());
              }

              AirportResponse arrivalAirport = null;
              if (fi.getArrivalAirportId() != null) {
                  arrivalAirport = airportClient.getAirportById(fi.getArrivalAirportId());
              }
              return FlightInstanceMapper.toResponse(fi,aircraft,airline,departureAirport,arrivalAirport);
          } catch (Exception e) {
              throw new RuntimeException(e);
          }
        });
    }

    @Override
    public Page<FlightInstanceResponse> searchPublicFlights(Long departureAirportId, Long arrivalAirportId, LocalDate onDate, Pageable pageable) throws Exception {
        LocalDateTime now = LocalDateTime.now();

        // If a date strictly before today is requested, past flights cannot be booked by the public
        if (onDate != null && onDate.isBefore(now.toLocalDate())) {
            return Page.empty(pageable);
        }

        LocalDateTime dayStart = (onDate != null) ? onDate.atStartOfDay() : now;
        // Never allow public search start time to be in the past
        if (dayStart.isBefore(now)) {
            dayStart = now;
        }

        LocalDateTime dayEnd = (onDate != null) ? onDate.atTime(23, 59, 59) : null;
        
        return flightInstanceRepository.searchPublicFlights(
                departureAirportId, arrivalAirportId, dayStart, dayEnd, pageable
        ).map(fi -> {
            try {
                AircraftResponse aircraft = null;
                if (fi.getAircraftId() != null) {
                    try {
                        aircraft = airlineClient.getAircraftById(fi.getAircraftId());
                    } catch (Exception ignored) {}
                }
                Long airlineId = fi.getAirlineId() != null ? fi.getAirlineId() : (fi.getFlight() != null ? fi.getFlight().getAirlineId() : null);
                AirlineResponse airline = null;
                if (airlineId != null) {
                    try {
                        airline = airlineClient.getAirlineById(airlineId);
                    } catch (Exception ignored) {}
                }
                AirportResponse departureAirport = null;
                if (fi.getDepartureAirportId() != null) {
                    try {
                        departureAirport = airportClient.getAirportById(fi.getDepartureAirportId());
                    } catch (Exception ignored) {}
                }
                AirportResponse arrivalAirport = null;
                if (fi.getArrivalAirportId() != null) {
                    try {
                        arrivalAirport = airportClient.getAirportById(fi.getArrivalAirportId());
                    } catch (Exception ignored) {}
                }
                return FlightInstanceMapper.toResponse(fi, aircraft, airline, departureAirport, arrivalAirport);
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
        AircraftResponse aircraft = null;
        if (update.getAircraftId() != null) {
            aircraft = airlineClient.getAircraftById(update.getAircraftId());
            if (aircraft != null && !aircraft.getAirlineId().equals(airline.getId())) {
                throw new Exception("Unauthorized: Aircraft does not belong to your airline.");
            }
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
    @Transactional
    public FlightInstanceResponse assignAircraft(Long userId, Long instanceId, Long aircraftId) throws Exception {
        AirlineResponse airline = airlineClient.getAirlineByOwner(userId);
        if (airline == null) {
            throw new Exception("Airline not found with given user id");
        }

        FlightInstance instance = flightInstanceRepository.findById(instanceId).orElseThrow(() -> new Exception("Instance not found with ID: " + instanceId));

        // 1. Fetch physical plane
        AircraftResponse aircraft = airlineClient.getAircraftById(aircraftId);
        if (aircraft == null) throw new Exception("Aircraft not found with ID: " + aircraftId);

        if (!aircraft.getAirlineId().equals(airline.getId())) {
            throw new Exception("Unauthorized: Aircraft does not belong to your airline.");
        }

        // --- EQUIPMENT SWAP LOGIC ---
        if (instance.getAircraftId() != null) {
            boolean hasBookings = instance.getTotalSeats() != null &&
                    instance.getAvailableSeats() != null &&
                    !instance.getTotalSeats().equals(instance.getAvailableSeats());

            if (hasBookings) {
                // Re-accommodate confirmed passengers onto new aircraft layout
                flightSeatService.reaccomodateSeatsForAircraftSwap(instance, aircraftId, userId);
                return getFlightInstanceById(instanceId, userId);
            } else {
                // If nobody booked yet, delete the old seat map so we can generate the new one
                flightSeatService.deleteSeatsByFlightInstance(instanceId);
            }
        }

        // 2. Assign tail and capacity
        instance.setAircraftId(aircraftId);
        instance.setTotalSeats(aircraft.getTotalSeats());
        instance.setAvailableSeats(aircraft.getTotalSeats());
        FlightInstance updated = flightInstanceRepository.save(instance);

        // 3. Generate the physical seat map for booking
        flightSeatService.generateSeatsForFlight(updated, aircraft.getId(), userId);

        return getFlightInstanceById(instanceId, userId);
    }

    @Override
    @Transactional
    public void deleteFlightInstance(Long id) throws Exception {
        FlightInstance existing = flightInstanceRepository.findById(id).orElseThrow(
                () -> new Exception("Flight instance not found with ID: " + id)
        );

        if (existing.getTotalSeats() != null && existing.getAvailableSeats() != null
                && existing.getAvailableSeats() < existing.getTotalSeats()) {
            throw new Exception("Cannot delete flight instance because passengers have already booked seats on this flight. Cancel or re-accommodate passengers first.");
        }

        // Clean up generated seat records first to prevent Foreign Key constraint violation
        flightSeatService.deleteSeatsByFlightInstance(id);
        flightInstanceRepository.delete(existing);
    }

    @Override
    @Transactional
    public void deductSeats(Long id, int count) throws Exception {
        int updatedRows = flightInstanceRepository.decrementAvailableSeats(id, count);
        if (updatedRows == 0) {
            throw new Exception("Not enough available seats or flight instance not found!");
        }
    }
}
