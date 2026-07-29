package com.flyit.mapper;

import com.flyit.model.Aircraft;
import com.flyit.model.Airline;
import com.flyit.payload.request.AircraftRequest;
import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.AirportResponse;

public class AircraftMapper {
    public static Aircraft toEntity(AircraftRequest request, Airline airline) {
        if (request == null) {
            return null;
        }

        Aircraft aircraft = new Aircraft();
        aircraft.setCode(request.getCode());
        aircraft.setManufacturer(request.getManufacturer());
        
        if (request.getSeatingCapacity() != null) {
            aircraft.setSeatingCapacity(request.getSeatingCapacity());
        }
        if (request.getEconomySeats() != null) {
            aircraft.setEconomySeats(request.getEconomySeats());
        }
        if (request.getPremiumEconomySeats() != null) {
            aircraft.setPremiumEconomySeats(request.getPremiumEconomySeats());
        }
        if (request.getBusinessSeats() != null) {
            aircraft.setBusinessSeats(request.getBusinessSeats());
        }
        if (request.getFirstClassSeats() != null) {
            aircraft.setFirstClassSeats(request.getFirstClassSeats());
        }
        
        aircraft.setRangeKm(request.getRangeKm());
        aircraft.setCruisingSpeedKmh(request.getCruisingSpeedKmh());
        aircraft.setMaxAltitudeFt(request.getMaxAltitudeFt());
        aircraft.setYearOfManufacture(request.getYearOfManufacture());
        
        // Note: property is named registrationData in Aircraft but registrationDate in AircraftRequest
        aircraft.setRegistrationData(request.getRegistrationDate());
        aircraft.setNextMaintenanceDate(request.getNextMaintenanceDate());
        
        if (request.getStatus() != null) {
            aircraft.setStatus(request.getStatus());
        }
        if (request.getIsAvailable() != null) {
            aircraft.setIsAvailable(request.getIsAvailable());
        }
        
        aircraft.setCurrentAirportId(request.getCurrentAirportId());
        
        // Set the airline relationship
        aircraft.setAirline(airline);

        aircraft.setModel(request.getModel());
        return aircraft;
    }
    
    public static AircraftResponse toResponse(Aircraft aircraft, AirportResponse airportResponse) {
        if (aircraft == null) {
            return null;
        }
        
        return AircraftResponse.builder()
                .Id(aircraft.getId())
                .code(aircraft.getCode())
                .manufacturer(aircraft.getManufacturer())
                .model(aircraft.getModel())
                .seatingCapacity(aircraft.getSeatingCapacity())
                .economySeats(aircraft.getEconomySeats())
                .premiumEconomySeats(aircraft.getPremiumEconomySeats())
                .businessSeats(aircraft.getBusinessSeats())
                .firstClassSeats(aircraft.getFirstClassSeats())
                .rangeKm(aircraft.getRangeKm())
                .cruisingSpeedKmh(aircraft.getCruisingSpeedKmh())
                .maxAltitudeFt(aircraft.getMaxAltitudeFt())
                .yearOfManufacture(aircraft.getYearOfManufacture())
                .registrationData(aircraft.getRegistrationData())
                .nextMaintenanceDate(aircraft.getNextMaintenanceDate())
                .status(aircraft.getStatus())
                .isAvailable(aircraft.getIsAvailable())
                .airlineId(aircraft.getAirline() != null ? aircraft.getAirline().getId() : null)
                .airlineName(aircraft.getAirline() != null ? aircraft.getAirline().getName() : null)
                .airlineIataCode(aircraft.getAirline() != null ? aircraft.getAirline().getIataCode() : null)
                .currentAirportId(aircraft.getCurrentAirportId())
                .currentAirportCity(airportResponse!=null && airportResponse.getCity()!=null? airportResponse.getCity().getName():null )
                .currentAirportCode(airportResponse!=null && airportResponse.getIataCode()!=null? airportResponse.getIataCode():null)
                .currentAirportName(airportResponse!=null && airportResponse.getDetailedName()!=null? airportResponse.getDetailedName():null)
                .totalSeats(aircraft.getTotalSeats())
                .requireMaintenance(aircraft.requiresMaintenance())
                .isOperational(aircraft.isOperational())
                .createdAt(aircraft.getCreatedAt())
                .updatedAt(aircraft.getUpdatedAt())
                .build();
    }

    public static void updateEntity(Aircraft aircraft, AircraftRequest request, Airline airline) {
        if (aircraft == null || request == null) {
            return;
        }

        aircraft.setCode(request.getCode());
        aircraft.setManufacturer(request.getManufacturer());
        
        if (request.getSeatingCapacity() != null) {
            aircraft.setSeatingCapacity(request.getSeatingCapacity());
        }
        if (request.getEconomySeats() != null) {
            aircraft.setEconomySeats(request.getEconomySeats());
        }
        if (request.getPremiumEconomySeats() != null) {
            aircraft.setPremiumEconomySeats(request.getPremiumEconomySeats());
        }
        if (request.getBusinessSeats() != null) {
            aircraft.setBusinessSeats(request.getBusinessSeats());
        }
        if (request.getFirstClassSeats() != null) {
            aircraft.setFirstClassSeats(request.getFirstClassSeats());
        }
        
        aircraft.setRangeKm(request.getRangeKm());
        aircraft.setCruisingSpeedKmh(request.getCruisingSpeedKmh());
        aircraft.setMaxAltitudeFt(request.getMaxAltitudeFt());
        aircraft.setYearOfManufacture(request.getYearOfManufacture());
        
        // Note: property is named registrationData in Aircraft but registrationDate in AircraftRequest
        aircraft.setRegistrationData(request.getRegistrationDate());
        aircraft.setNextMaintenanceDate(request.getNextMaintenanceDate());
        
        if (request.getStatus() != null) {
            aircraft.setStatus(request.getStatus());
        }
        if (request.getIsAvailable() != null) {
            aircraft.setIsAvailable(request.getIsAvailable());
        }
        
        aircraft.setCurrentAirportId(request.getCurrentAirportId());
        
        if (airline != null) {
            aircraft.setAirline(airline);
        }
    }
}
