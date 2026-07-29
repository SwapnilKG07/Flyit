package com.flyit.mapper;

import com.flyit.model.Flight;
import com.flyit.model.FlightSchedule;
import com.flyit.payload.request.FlightScheduleRequest;
import com.flyit.payload.response.AirportResponse;
import com.flyit.payload.response.FlightScheduleResponse;

public class FlightScheduleMapper {
    public static FlightSchedule toEntity(FlightScheduleRequest flightScheduleRequest, Flight flight) {
        if (flightScheduleRequest == null || flight == null) return null;
        return FlightSchedule.builder().flight(flight)
                .departureAirportId(flight.getDepartureAirportId())
                .arrivalAirportId(flight.getDepartureAirportId())
                .departureDateTime(flightScheduleRequest.getDepartureTime())
                .arrivalDateTime(flightScheduleRequest.getArrivalTime())
                .startDate(flightScheduleRequest.getStartDate())
                .endDate(flightScheduleRequest.getEndDate())
                .operatingDays(flightScheduleRequest.getOperatingDays())
                .isActive(flightScheduleRequest.getIsActive())
                .build();
    }

    public static FlightScheduleResponse toResponse(FlightSchedule flightSchedule,
                                                    AirportResponse departureAirport,
                                                    AirportResponse arrivalAirport
    ) {
        if (flightSchedule == null) return null;
        return FlightScheduleResponse.builder()
                .id(flightSchedule.getId())
                .flightId(flightSchedule.getFlight().getId())
                .flightNumber(flightSchedule.getFlight().getFlightNumber())
                .departureAirport(departureAirport)
                .arrivalAirport(arrivalAirport)
                .departureTime(flightSchedule.getDepartureDateTime())
                .arrivalTime(flightSchedule.getArrivalDateTime())
                .startDate(flightSchedule.getStartDate())
                .endDate(flightSchedule.getEndDate())
                .operatingDays(flightSchedule.getOperatingDays())
                .isActive(flightSchedule.getIsActive())
                .build();
    }

    public static void updateEntity(FlightScheduleRequest request, FlightSchedule existing) {
        if (request == null || existing == null) return;
        if (request.getDepartureTime() != null) existing.setDepartureDateTime(request.getDepartureTime());
        if (request.getArrivalTime() != null) existing.setArrivalDateTime(request.getDepartureTime());
        if (request.getStartDate() != null) existing.setStartDate(request.getStartDate());
        if (request.getEndDate() != null) existing.setEndDate(request.getEndDate());
        if (request.getOperatingDays() != null) existing.setOperatingDays(request.getOperatingDays());
        if (request.getIsActive() != null) existing.setIsActive(request.getIsActive());

    }
}
