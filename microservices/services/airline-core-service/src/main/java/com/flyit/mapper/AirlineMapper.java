package com.flyit.mapper;

import com.flyit.embeddable.Support;
import com.flyit.model.Airline;
import com.flyit.payload.request.AirlineRequest;
import com.flyit.payload.response.AirlineResponse;

public class AirlineMapper {
    public static Airline toEntity(AirlineRequest request, Long ownerId) {
        if (request == null) return null;
        Airline airline = Airline.builder()
                .iataCode(request.getIataCode())
                .icaoCode(request.getIcaoCode())
                .name(request.getName())
                .ownerId(ownerId)
                .alias(request.getAlias())
                .logoUrl(request.getLogoUrl())
                .website(request.getWebsite())
                .status(request.getStatus())
                .alliance(request.getAlliance())
                .headquarterCityId(request.getHeadquarterCityId())
                .build();

        if (request.getSupportEmail() != null
                || request.getSupportPhone() != null || request.getSupportHours() != null
        ) {
            airline.setSupport(Support.builder().email(request.getSupportEmail()).phone(request.getSupportPhone()).hours(request.getSupportHours()).build());
        }
        return airline;
    }

    public static AirlineResponse toResponse(Airline airline) {
        if (airline == null) return null;
        return AirlineResponse.builder()
                .Id(airline.getId())
                .iataCode(airline.getIataCode())
                .icaoCode(airline.getIcaoCode())
                .name(airline.getName())
                .alias(airline.getAlias())
                .logoUrl(airline.getLogoUrl())
                .website(airline.getWebsite())
                .status(airline.getStatus())
                .alliance(airline.getAlliance())
                .createdAt(airline.getCreatedAt())
                .updatedAt(airline.getUpdatedAt())
                .headquarterCityId(airline.getHeadquarterCityId())
                .ownerId(airline.getOwnerId())
                .updatedById(airline.getUpdatedById())
                .support(airline.getSupport())
                .build();
    }

    public static void updateEntity(Airline airline, AirlineRequest request) {
        if (airline == null || request == null) return;

        airline.setIataCode(request.getIataCode());
        airline.setIcaoCode(request.getIcaoCode());
        airline.setName(request.getName());
        airline.setAlias(request.getAlias());
        airline.setLogoUrl(request.getLogoUrl());
        airline.setWebsite(request.getWebsite());
        airline.setStatus(request.getStatus());
        airline.setAlliance(request.getAlliance());
        airline.setHeadquarterCityId(request.getHeadquarterCityId());

        if (airline.getSupport() == null) {
            airline.setSupport(new Support());
        }
        airline.getSupport().setEmail(request.getSupportEmail());
        airline.getSupport().setPhone(request.getSupportPhone());
        airline.getSupport().setHours(request.getSupportHours());
    }
}
