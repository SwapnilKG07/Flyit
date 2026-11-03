package com.flyit.mapper;

import com.flyit.model.Aircraft;
import com.flyit.model.Airline;
import com.flyit.payload.request.AircraftRequest;
import com.flyit.payload.request.SeatMapRequest;
import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.AirportResponse;
import com.flyit.payload.response.SeatMapResponse;
import com.flyit.model.AircraftDeck;
import com.flyit.model.AircraftCabin;
import com.flyit.model.AircraftRow;
import com.flyit.model.AircraftSeat;
import java.util.stream.Collectors;
import java.util.Collections;
import java.util.List;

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
        aircraft.setRegistrationDate(request.getRegistrationDate());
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
                .registrationDate(aircraft.getRegistrationDate())
                .registrationData(aircraft.getRegistrationDate())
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
        aircraft.setRegistrationDate(request.getRegistrationDate());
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

    public static SeatMapResponse toSeatMapResponse(Aircraft aircraft) {
        if (aircraft == null) {
            return null;
        }

        return SeatMapResponse.builder()
                .aircraftId(aircraft.getId())
                .decks(aircraft.getDecks() == null ? Collections.emptyList() : 
                    aircraft.getDecks().stream().map(deck -> SeatMapResponse.DeckDTO.builder()
                        .id(deck.getId())
                        .name(deck.getName())
                        .level(deck.getLevel())
                        .cabins(deck.getCabins() == null ? Collections.emptyList() :
                            deck.getCabins().stream().map(cabin -> SeatMapResponse.CabinDTO.builder()
                                .id(cabin.getId())
                                .name(cabin.getName())
                                .rows(cabin.getRows() == null ? Collections.emptyList() :
                                    cabin.getRows().stream().map(row -> SeatMapResponse.RowDTO.builder()
                                        .id(row.getId())
                                        .rowNumber(row.getRowNumber())
                                        .isExitRow(row.getIsExitRow())
                                        .hasExtraLegroom(row.getHasExtraLegroom())
                                        .seats(row.getSeats() == null ? Collections.emptyList() :
                                            row.getSeats().stream().map(seat -> SeatMapResponse.SeatDTO.builder()
                                                .id(seat.getId())
                                                .seatCode(seat.getSeatCode())
                                                .isWindow(seat.getIsWindow())
                                                .isAisle(seat.getIsAisle())
                                                .build()
                                            ).collect(Collectors.toList())
                                        )
                                        .build()
                                    ).collect(Collectors.toList())
                                )
                                .build()
                            ).collect(Collectors.toList())
                        )
                        .build()
                    ).collect(Collectors.toList())
                )
                .build();
    }

    public static List<AircraftDeck> toDeckEntities(SeatMapRequest request, Aircraft aircraft) {
        if (request == null || request.getDecks() == null) {
            return Collections.emptyList();
        }

        return request.getDecks().stream().map(deckDto -> {
            AircraftDeck deck = AircraftDeck.builder()
                    .name(deckDto.getName())
                    .level(deckDto.getLevel())
                    .aircraft(aircraft)
                    .build();

            if (deckDto.getCabins() != null) {
                deck.setCabins(deckDto.getCabins().stream().map(cabinDto -> {
                    AircraftCabin cabin = AircraftCabin.builder()
                            .name(cabinDto.getName())
                            .deck(deck)
                            .build();

                    if (cabinDto.getRows() != null) {
                        cabin.setRows(cabinDto.getRows().stream().map(rowDto -> {
                            AircraftRow row = AircraftRow.builder()
                                    .rowNumber(rowDto.getRowNumber())
                                    .isExitRow(rowDto.getIsExitRow())
                                    .hasExtraLegroom(rowDto.getHasExtraLegroom())
                                    .cabin(cabin)
                                    .build();

                            if (rowDto.getSeats() != null) {
                                row.setSeats(rowDto.getSeats().stream().map(seatDto -> AircraftSeat.builder()
                                        .seatCode(seatDto.getSeatCode())
                                        .isWindow(seatDto.getIsWindow())
                                        .isAisle(seatDto.getIsAisle())
                                        .row(row)
                                        .build()
                                ).collect(Collectors.toList()));
                            }
                            return row;
                        }).collect(Collectors.toList()));
                    }
                    return cabin;
                }).collect(Collectors.toList()));
            }
            return deck;
        }).collect(Collectors.toList());
    }
}
