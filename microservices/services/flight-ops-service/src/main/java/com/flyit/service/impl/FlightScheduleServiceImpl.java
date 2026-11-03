package com.flyit.service.impl;

import com.flyit.enums.FlightStatus;
import com.flyit.mapper.FlightInstanceMapper;
import com.flyit.mapper.FlightScheduleMapper;
import com.flyit.model.Flight;
import com.flyit.model.FlightSchedule;
import com.flyit.payload.request.FlightInstanceRequest;
import com.flyit.payload.request.FlightScheduleRequest;
import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.AirlineResponse;
import com.flyit.payload.response.AirportResponse;
import com.flyit.payload.response.FlightScheduleResponse;
import com.flyit.repository.FlightRepository;
import com.flyit.repository.FlightScheduleRepository;
import com.flyit.service.FlightInstanceService;
import com.flyit.service.FlightScheduleService;
import com.flyit.client.AirlineClient;
import com.flyit.client.AirportClient;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import com.flyit.repository.FlightInstanceRepository;

@Service
@RequiredArgsConstructor
public class FlightScheduleServiceImpl implements FlightScheduleService {
    private final FlightScheduleRepository flightScheduleRepository;
    private final FlightRepository flightRepository;
    private final AirlineClient airlineClient;
    private final AirportClient airportClient;
    private final FlightInstanceService flightInstanceService;
    private final FlightInstanceRepository flightInstanceRepository;
    private final com.flyit.service.FlightSeatService flightSeatService;

    @Override
    @jakarta.transaction.Transactional
    public FlightScheduleResponse createFlightSchedule(Long userId, FlightScheduleRequest flightScheduleRequest) throws Exception {
        Long airlineId = airlineClient.getAirlineByOwner(userId).getId();
        Flight flight=flightRepository.findById(flightScheduleRequest.getFlightId()).orElseThrow(()->new Exception("Flight not found with given flight id"));

        if(flightScheduleRequest.getEndDate().isBefore(flightScheduleRequest.getStartDate())){
            throw new Exception("Provided End date is before start date");
        }
       FlightSchedule flightSchedule= flightScheduleRepository.save(
                FlightScheduleMapper.toEntity(flightScheduleRequest,flight));
        // create flight instance for schedule
        List<DayOfWeek>operatingDays=flightSchedule.getOperatingDays();
        LocalDate startDate=flightSchedule.getStartDate();
        LocalDate endDate=flightSchedule.getEndDate();
        FlightInstanceRequest flightInstanceRequest=FlightInstanceRequest.builder()
                .flightId(flight.getId())
                .scheduleId(flightSchedule.getId())
                .departureAirportId(flight.getDepartureAirportId())
                .arrivalAirportId(flight.getArrivalAirportId())
                .status(FlightStatus.SCHEDULED)
                .build();
        for(LocalDate date=startDate; !date.isAfter(endDate);date=date.plusDays(1)){
            if(operatingDays.contains(date.getDayOfWeek())){
                flightInstanceRequest.setDepartureDateTime(
                        LocalDateTime.of(date,flightSchedule.getDepartureTime())
                );
                
                LocalDate arrivalDate = date;
                if (flightSchedule.getArrivalTime().isBefore(flightSchedule.getDepartureTime())) {
                    arrivalDate = date.plusDays(1);
                }

                flightInstanceRequest.setArrivalDateTime(
                        LocalDateTime.of(arrivalDate,flightSchedule.getArrivalTime())
                );
                flightInstanceService.createFlightInstance(userId,flightInstanceRequest);
            }
        }
        return convertToFlightScheduleResponse(flightSchedule);
    }

    @Override
    public FlightScheduleResponse getFlightScheduleById(Long id) throws Exception {
        FlightSchedule flightSchedule=flightScheduleRepository.findById(id).orElseThrow(()->new  Exception("Flight schedule not found with id"));
        return  convertToFlightScheduleResponse(flightSchedule);
    }

    @Override
    public List<FlightScheduleResponse> getFlightScheduleByAirline(Long userId) {
       Long airlineId = airlineClient.getAirlineByOwner(userId).getId();
       List<FlightSchedule>schedules= flightScheduleRepository.findByFlightAirlineId(airlineId);

       return schedules.stream().map(this::convertToFlightScheduleResponse).toList();
    }

    @Override
    @jakarta.transaction.Transactional
    public FlightScheduleResponse updateFlightSchedule(Long id, FlightScheduleRequest request) throws Exception {
        FlightSchedule existing = flightScheduleRepository.findById(id).orElseThrow(
                () -> new Exception("Flight schedule not found with id: " + id)
        );
        FlightScheduleMapper.updateEntity(request, existing);
        FlightSchedule updatedSchedule = flightScheduleRepository.save(existing);

        // Synchronize future flight instances with updated schedule timings and operational days
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        java.util.List<com.flyit.model.FlightInstance> instances = flightInstanceRepository.findByScheduleId(id);

        for (com.flyit.model.FlightInstance instance : instances) {
            if (instance.getDepartureDateTime().isAfter(now)) {
                java.time.LocalDate instanceDate = instance.getDepartureDateTime().toLocalDate();
                java.time.DayOfWeek dayOfWeek = instanceDate.getDayOfWeek();

                boolean isStillOperating = Boolean.TRUE.equals(updatedSchedule.getIsActive())
                        && (updatedSchedule.getOperatingDays() == null || updatedSchedule.getOperatingDays().contains(dayOfWeek))
                        && (updatedSchedule.getStartDate() == null || !instanceDate.isBefore(updatedSchedule.getStartDate()))
                        && (updatedSchedule.getEndDate() == null || !instanceDate.isAfter(updatedSchedule.getEndDate()));

                if (!isStillOperating) {
                    if (instance.getAircraftId() == null) {
                        flightSeatService.deleteSeatsByFlightInstance(instance.getId());
                        flightInstanceRepository.delete(instance);
                    } else if (instance.getAvailableSeats() != null && instance.getTotalSeats() != null
                            && instance.getAvailableSeats().equals(instance.getTotalSeats())) {
                        instance.setStatus(com.flyit.enums.FlightStatus.CANCELLED);
                        flightInstanceRepository.save(instance);
                    }
                } else {
                    // Update times if no passengers booked
                    boolean hasBookings = instance.getAvailableSeats() != null && instance.getTotalSeats() != null
                            && instance.getAvailableSeats() < instance.getTotalSeats();
                    if (!hasBookings && updatedSchedule.getDepartureTime() != null && updatedSchedule.getArrivalTime() != null) {
                        instance.setDepartureDateTime(java.time.LocalDateTime.of(instanceDate, updatedSchedule.getDepartureTime()));
                        java.time.LocalDate arrivalDate = instanceDate;
                        if (updatedSchedule.getArrivalTime().isBefore(updatedSchedule.getDepartureTime())) {
                            arrivalDate = instanceDate.plusDays(1);
                        }
                        instance.setArrivalDateTime(java.time.LocalDateTime.of(arrivalDate, updatedSchedule.getArrivalTime()));
                        flightInstanceRepository.save(instance);
                    }
                }
            }
        }

        return convertToFlightScheduleResponse(updatedSchedule);
    }

    @Override
    @jakarta.transaction.Transactional
    public void deleteFlightSchedule(Long id) throws Exception {
        FlightSchedule existing=flightScheduleRepository.findById(id).orElseThrow(()->new  Exception("Flight schedule not found with id"));
        
        // TERMINATION PATTERN
        // 1. Mark schedule as inactive and end it today
        existing.setIsActive(false);
        existing.setEndDate(java.time.LocalDate.now());
        flightScheduleRepository.save(existing);
        
        // 2. Delete only FUTURE flight instances that don't have an aircraft assigned yet.
        // We preserve historical flights and future flights that have already been assigned/booked.
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        java.util.List<com.flyit.model.FlightInstance> instances = flightInstanceRepository.findByScheduleId(id);
        
        for (com.flyit.model.FlightInstance instance : instances) {
            if (instance.getDepartureDateTime().isAfter(now) && instance.getAircraftId() == null) {
                flightSeatService.deleteSeatsByFlightInstance(instance.getId());
                flightInstanceRepository.delete(instance);
            } else if (instance.getDepartureDateTime().isAfter(now) && instance.getAircraftId() != null) {
                // If it HAS an aircraft, it means we committed to it (potentially sold tickets).
                // We should cancel it by setting status to CANCELLED instead of hard deleting.
                instance.setStatus(com.flyit.enums.FlightStatus.CANCELLED);
                flightInstanceRepository.save(instance);
            }
        }
    }

    FlightScheduleResponse convertToFlightScheduleResponse(FlightSchedule flightSchedule){

        AirportResponse departureAirport = airportClient.getAirportById(flightSchedule.getDepartureAirportId());
        AirportResponse arrivalAirport = airportClient.getAirportById(flightSchedule.getArrivalAirportId());
        return FlightScheduleMapper.toResponse(flightSchedule,departureAirport,arrivalAirport);
    }
}
