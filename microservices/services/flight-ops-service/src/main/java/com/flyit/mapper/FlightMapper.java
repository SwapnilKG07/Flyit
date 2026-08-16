package com.flyit.mapper;

import com.flyit.model.Flight;
import com.flyit.payload.request.FlightRequest;
import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.AirlineResponse;
import com.flyit.payload.response.AirportResponse;
import com.flyit.payload.response.FlightResponse;

public class FlightMapper {

    public static Flight toEntity(FlightRequest request) {
        if (request == null) return null;
        return Flight.builder()
                .flightNumber(request.getFlightNumber())
                .airlineId(request.getAirlineId())
                .departureAirportId(request.getDepartureAirportId())
                .arrivalAirportId(request.getArrivalAirportId())
                .economyPrice(request.getEconomyPrice())
                .businessPrice(request.getBusinessPrice())
                .firstClassPrice(request.getFirstClassPrice())
                .isOperational(request.getIsOperational() != null ? request.getIsOperational() : true)
                .build();
    }

    public static FlightResponse toResponse(
            Flight flight,
            AirlineResponse airlineResponse,
            AirportResponse departureAirport,
            AirportResponse arrivalAirport

    ) {
        if (flight == null) return null;
        return FlightResponse.builder()
                .id(flight.getId())
                .flightNumber(flight.getFlightNumber())
                .airline(airlineResponse)
                .departureAirport(departureAirport)
                .arrivalAirport(arrivalAirport)
                .economyPrice(flight.getEconomyPrice())
                .businessPrice(flight.getBusinessPrice())
                .firstClassPrice(flight.getFirstClassPrice())
                .isOperational(flight.getIsOperational())
                .createdAt(flight.getCreatedAt())
                .updatedAt(flight.getUpdatedAt())
                .build();
    }

    public static void updateEntity(FlightRequest request, Flight existing) {
        if (request == null || existing == null) return;

        if (request.getFlightNumber() != null) existing.setFlightNumber(request.getFlightNumber());
        if (request.getAirlineId() != null) existing.setAirlineId(request.getAirlineId());
        if (request.getDepartureAirportId() != null) existing.setDepartureAirportId(request.getDepartureAirportId());
        if (request.getArrivalAirportId() != null) existing.setArrivalAirportId(request.getArrivalAirportId());
        if (request.getEconomyPrice() != null) existing.setEconomyPrice(request.getEconomyPrice());
        if (request.getBusinessPrice() != null) existing.setBusinessPrice(request.getBusinessPrice());
        if (request.getFirstClassPrice() != null) existing.setFirstClassPrice(request.getFirstClassPrice());
        if(request.getIsOperational()!=null) existing.setIsOperational(request.getIsOperational());
    }
}
