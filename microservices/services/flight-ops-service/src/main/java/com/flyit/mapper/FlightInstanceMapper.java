package com.flyit.mapper;


import com.flyit.enums.FlightStatus;
import com.flyit.model.Flight;
import com.flyit.model.FlightInstance;
import com.flyit.payload.dto.PricingQuote;
import com.flyit.payload.request.FlightInstanceRequest;
import com.flyit.payload.response.*;
import com.flyit.util.PricingCalculator;

public class FlightInstanceMapper {
    public static FlightInstance toEntity(FlightInstanceRequest flightInstanceRequest, Flight flight) {
        if (flightInstanceRequest == null || flight == null) return null;
        return FlightInstance.builder()
                .airlineId(flight.getAirlineId())
                .flight(flight)
                .departureAirportId(
                        flightInstanceRequest.getDepartureAirportId() != null ? flightInstanceRequest.getDepartureAirportId() : flight.getDepartureAirportId()
                )
                .aircraftId(flightInstanceRequest.getAircraftId())
                .arrivalAirportId(
                        flightInstanceRequest.getArrivalAirportId() != null ? flightInstanceRequest.getArrivalAirportId() : flight.getArrivalAirportId()
                ).scheduleId(flightInstanceRequest.getScheduleId())
                .departureDateTime(flightInstanceRequest.getDepartureDateTime())
                .arrivalDateTime(flightInstanceRequest.getArrivalDateTime())
                .status(FlightStatus.SCHEDULED)
                .minAdvanceBookingDays(flightInstanceRequest.getMinAdvancedBookingDays())
                .maxAdvanceBookingDays(flightInstanceRequest.getMaxAdvancedBookingDays())
                .economyPrice(flight.getEconomyPrice())
                .businessPrice(flight.getBusinessPrice())
                .firstClassPrice(flight.getFirstClassPrice())
                .isActive(
                        flightInstanceRequest.getIsActive() != null ? flightInstanceRequest.getIsActive() : true

                ).build();
    }

    public static FlightInstanceResponse toResponse(FlightInstance fi,
                                                    AircraftResponse aircraftResponse,
                                                    AirlineResponse airlineResponse,
                                                    AirportResponse departureAirport,
                                                    AirportResponse arrivalAirport
    ) {
        if (fi == null) return null;

        PricingQuote economyQuote = PricingCalculator.calculateQuote(
                fi.getEconomyPrice(), fi.getTotalSeats(), fi.getAvailableSeats(), fi.getDepartureDateTime(), "ECONOMY", fi.getId()
        );
        PricingQuote businessQuote = PricingCalculator.calculateQuote(
                fi.getBusinessPrice(), fi.getTotalSeats(), fi.getAvailableSeats(), fi.getDepartureDateTime(), "BUSINESS", fi.getId()
        );
        PricingQuote firstClassQuote = PricingCalculator.calculateQuote(
                fi.getFirstClassPrice(), fi.getTotalSeats(), fi.getAvailableSeats(), fi.getDepartureDateTime(), "FIRST", fi.getId()
        );

        boolean isSurge = economyQuote.getBasePrice() != null && !economyQuote.getFinalPrice().equals(economyQuote.getBasePrice());
        String surgeReason = isSurge ? economyQuote.getAppliedMultiplierMessage() : null;

        return FlightInstanceResponse.builder()
                .id(fi.getId())
                .flightId(fi.getFlight().getId() != null ? fi.getFlight().getId() : null)
                .flightNumber(fi.getFlight().getId() != null ? fi.getFlight().getFlightNumber() : null)
                .airlineId(fi.getAirlineId())
                .airlineName(airlineResponse != null ? airlineResponse.getName() : null)
                .airlineLogo(airlineResponse != null ? airlineResponse.getLogoUrl() : null)
                .aircraftId(aircraftResponse != null ? aircraftResponse.getId() : null)
                .aircraftModal(aircraftResponse != null ? aircraftResponse.getModel() : null)
                .aircraftCode(aircraftResponse != null ? aircraftResponse.getCode() : null)
                .departureAirport(departureAirport)
                .arrivalAirport(arrivalAirport)
                .departureDateTime(fi.getDepartureDateTime())
                .arrivalDateTime(fi.getArrivalDateTime())
                .formatedDuration(fi.getFormatedDuration())
                .totalSeats(fi.getTotalSeats())
                .availableSeats(fi.getAvailableSeats())
                .status(fi.getStatus())
                .economyPrice(fi.getEconomyPrice())
                .businessPrice(fi.getBusinessPrice())
                .firstClassPrice(fi.getFirstClassPrice())
                .dynamicEconomyPrice(economyQuote.getFinalPrice())
                .dynamicBusinessPrice(businessQuote.getFinalPrice())
                .dynamicFirstClassPrice(firstClassQuote.getFinalPrice())
                .isSurgeActive(isSurge)
                .surgeReason(surgeReason)
                .minAdvanceBookingDays(fi.getMinAdvanceBookingDays())
                .maxAdvanceBookingDays(fi.getMaxAdvanceBookingDays())
                .isActive(fi.getIsActive())
                .build();
    }

    public static void updateEntity(FlightInstanceRequest request, FlightInstance existing) {
        if (request == null || existing == null) return;
        
        if (request.getDepartureAirportId() != null) {
            existing.setDepartureAirportId(request.getDepartureAirportId());
        }
        if (request.getArrivalAirportId() != null) {
            existing.setArrivalAirportId(request.getArrivalAirportId());
        }

        if (request.getAircraftId() != null) existing.setAircraftId(request.getAircraftId());

        if (request.getScheduleId() != null) {
            existing.setScheduleId(request.getScheduleId());
        }
        if (request.getDepartureDateTime() != null) {
            existing.setDepartureDateTime(request.getDepartureDateTime());
        }
        if (request.getArrivalDateTime() != null) {
            existing.setArrivalDateTime(request.getArrivalDateTime());
        }
        if (request.getMinAdvancedBookingDays() != null) {
            existing.setMinAdvanceBookingDays(request.getMinAdvancedBookingDays());
        }
        if (request.getMaxAdvancedBookingDays() != null) {
            existing.setMaxAdvanceBookingDays(request.getMaxAdvancedBookingDays());
        }
        if (request.getIsActive() != null) {
            existing.setIsActive(request.getIsActive());
        }
    }
}
