package com.flyit.service.impl;

import com.flyit.client.AirlineClient;
import com.flyit.model.FlightInstance;
import com.flyit.model.FlightSeat;
import com.flyit.payload.response.AircraftResponse;
import com.flyit.payload.response.FlightSeatResponse;
import com.flyit.payload.response.SeatMapResponse;
import com.flyit.repository.FlightSeatRepository;
import com.flyit.repository.FlightInstanceRepository;
import com.flyit.service.FlightSeatService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class FlightSeatServiceImpl implements FlightSeatService {
    private final FlightSeatRepository flightSeatRepository;
    private final AirlineClient airlineClient;
    private final FlightInstanceRepository flightInstanceRepository;

    private List<FlightSeat> buildSeatMap(FlightInstance flightInstance, Long aircraftId, Long userId, AircraftResponse aircraft) {
        SeatMapResponse blueprint = null;
        try {
            if (userId != null) {
                blueprint = airlineClient.getAircraftSeatMap(aircraftId, userId);
            }
        } catch (Exception ignored) {}

        List<FlightSeat> generatedSeats = new ArrayList<>();
        if (blueprint != null && blueprint.getDecks() != null && !blueprint.getDecks().isEmpty()) {
            for (SeatMapResponse.DeckDTO deck : blueprint.getDecks()) {
                if (deck.getCabins() == null) continue;
                for (SeatMapResponse.CabinDTO cabin : deck.getCabins()) {
                    double multiplier = 1.0;
                    String cabinName = cabin.getName().toLowerCase();
                    if (cabinName.contains("business")) multiplier = 3.0;
                    else if (cabinName.contains("premium")) multiplier = 1.5;
                    else if (cabinName.contains("first")) multiplier = 5.0;

                    if (cabin.getRows() == null) continue;
                    for (SeatMapResponse.RowDTO row : cabin.getRows()) {
                        if (row.getSeats() == null) continue;
                        for (SeatMapResponse.SeatDTO seatDto : row.getSeats()) {
                            FlightSeat seat = FlightSeat.builder()
                                    .flightInstance(flightInstance)
                                    .seatCode(row.getRowNumber() + seatDto.getSeatCode())
                                    .cabinClass(cabin.getName())
                                    .priceMultiplier(multiplier)
                                    .isAvailable(true)
                                    .isExitRow(row.getIsExitRow())
                                    .hasExtraLegroom(row.getHasExtraLegroom())
                                    .isWindow(seatDto.getIsWindow())
                                    .isAisle(seatDto.getIsAisle())
                                    .build();
                            generatedSeats.add(seat);
                        }
                    }
                }
            }
        }

        // Fallback: If no explicit blueprint decks exist, generate standard physical seat map from aircraft capacities
        if (generatedSeats.isEmpty()) {
            AircraftResponse ac = aircraft;
            if (ac == null) {
                try {
                    ac = airlineClient.getAircraftById(aircraftId);
                } catch (Exception ignored) {}
            }

            if (ac != null) {
                int currentRow = 1;

                // 1. First Class (4 seats per row: A, C, D, F)
                int firstSeats = ac.getFirstClassSeats() != null ? ac.getFirstClassSeats() : 0;
                int firstCreated = 0;
                while (firstCreated < firstSeats) {
                    String[] codes = {"A", "C", "D", "F"};
                    for (String code : codes) {
                        if (firstCreated >= firstSeats) break;
                        generatedSeats.add(FlightSeat.builder()
                                .flightInstance(flightInstance)
                                .seatCode(currentRow + code)
                                .cabinClass("First Class")
                                .priceMultiplier(5.0)
                                .isAvailable(true)
                                .isExitRow(false)
                                .hasExtraLegroom(true)
                                .isWindow(code.equals("A") || code.equals("F"))
                                .isAisle(code.equals("C") || code.equals("D"))
                                .build());
                        firstCreated++;
                    }
                    currentRow++;
                }

                // 2. Business Class (4 seats per row: A, C, D, F)
                int bizSeats = ac.getBusinessSeats() != null ? ac.getBusinessSeats() : 0;
                int bizCreated = 0;
                while (bizCreated < bizSeats) {
                    String[] codes = {"A", "C", "D", "F"};
                    for (String code : codes) {
                        if (bizCreated >= bizSeats) break;
                        generatedSeats.add(FlightSeat.builder()
                                .flightInstance(flightInstance)
                                .seatCode(currentRow + code)
                                .cabinClass("Business Class")
                                .priceMultiplier(3.0)
                                .isAvailable(true)
                                .isExitRow(false)
                                .hasExtraLegroom(true)
                                .isWindow(code.equals("A") || code.equals("F"))
                                .isAisle(code.equals("C") || code.equals("D"))
                                .build());
                        bizCreated++;
                    }
                    currentRow++;
                }

                // 3. Premium Economy (6 seats per row: A, B, C, D, E, F)
                int premSeats = ac.getPremiumEconomySeats() != null ? ac.getPremiumEconomySeats() : 0;
                int premCreated = 0;
                while (premCreated < premSeats) {
                    String[] codes = {"A", "B", "C", "D", "E", "F"};
                    for (String code : codes) {
                        if (premCreated >= premSeats) break;
                        generatedSeats.add(FlightSeat.builder()
                                .flightInstance(flightInstance)
                                .seatCode(currentRow + code)
                                .cabinClass("Premium Economy")
                                .priceMultiplier(1.5)
                                .isAvailable(true)
                                .isExitRow(false)
                                .hasExtraLegroom(true)
                                .isWindow(code.equals("A") || code.equals("F"))
                                .isAisle(code.equals("C") || code.equals("D"))
                                .build());
                        premCreated++;
                    }
                    currentRow++;
                }

                // 4. Economy Class (6 seats per row: A, B, C, D, E, F)
                int econSeats = ac.getEconomySeats() != null ? ac.getEconomySeats() : 0;
                int totalCapacity = ac.getTotalSeats() != null ? ac.getTotalSeats() :
                        (ac.getSeatingCapacity() != null ? ac.getSeatingCapacity() : 0);
                int accountedSoFar = firstCreated + bizCreated + premCreated;
                if (econSeats == 0 && totalCapacity > accountedSoFar) {
                    econSeats = totalCapacity - accountedSoFar;
                }
                int econCreated = 0;
                int econStartRow = currentRow;
                while (econCreated < econSeats) {
                    int relativeRow = currentRow - econStartRow;
                    boolean isExit = (relativeRow == 3 || relativeRow == 4);
                    String[] codes = {"A", "B", "C", "D", "E", "F"};
                    for (String code : codes) {
                        if (econCreated >= econSeats) break;
                        generatedSeats.add(FlightSeat.builder()
                                .flightInstance(flightInstance)
                                .seatCode(currentRow + code)
                                .cabinClass("Economy Class")
                                .priceMultiplier(1.0)
                                .isAvailable(true)
                                .isExitRow(isExit)
                                .hasExtraLegroom(isExit)
                                .isWindow(code.equals("A") || code.equals("F"))
                                .isAisle(code.equals("C") || code.equals("D"))
                                .build());
                        econCreated++;
                    }
                    currentRow++;
                }
            }
        }
        return generatedSeats;
    }

    @Override
    public void generateSeatsForFlight(FlightInstance flightInstance, Long aircraftId, Long userId) {
        List<FlightSeat> generatedSeats = buildSeatMap(flightInstance, aircraftId, userId, null);

        // Save them all in ONE massive, lightning-fast batch insert!
        if (!generatedSeats.isEmpty()) {
            flightSeatRepository.saveAll(generatedSeats);
            if (flightInstance.getTotalSeats() == null || flightInstance.getTotalSeats() == 0 || !flightInstance.getTotalSeats().equals(generatedSeats.size())) {
                flightInstance.setTotalSeats(generatedSeats.size());
                flightInstance.setAvailableSeats(generatedSeats.size());
                flightInstanceRepository.save(flightInstance);
            }
        }
    }

    private boolean isCabinClassCompatible(String cabin1, String cabin2) {
        if (cabin1 == null || cabin2 == null) return true;
        String c1 = cabin1.toLowerCase();
        String c2 = cabin2.toLowerCase();
        if (c1.contains("first") && c2.contains("first")) return true;
        if (c1.contains("business") && c2.contains("business")) return true;
        if (c1.contains("premium") && c2.contains("premium")) return true;
        if (c1.contains("economy") && c2.contains("economy")) return true;
        return false;
    }

    @Override
    @Transactional
    public void reaccomodateSeatsForAircraftSwap(FlightInstance flightInstance, Long newAircraftId, Long userId) throws Exception {
        AircraftResponse newAircraft = airlineClient.getAircraftById(newAircraftId);
        if (newAircraft == null) {
            throw new Exception("Replacement aircraft not found with ID: " + newAircraftId);
        }

        // 1. Fetch currently booked seats on this flight instance
        List<FlightSeat> currentSeats = flightSeatRepository.findByFlightInstanceId(flightInstance.getId());
        List<FlightSeat> bookedSeats = currentSeats.stream()
                .filter(s -> Boolean.FALSE.equals(s.getIsAvailable()))
                .toList();

        int confirmedPassengerCount = bookedSeats.size();
        int newTotalCapacity = newAircraft.getTotalSeats() != null ? newAircraft.getTotalSeats() :
                (newAircraft.getSeatingCapacity() != null ? newAircraft.getSeatingCapacity() : 0);

        if (newTotalCapacity < confirmedPassengerCount) {
            throw new Exception("Cannot swap aircraft: The replacement aircraft capacity (" + newTotalCapacity +
                    ") is less than confirmed passengers (" + confirmedPassengerCount + ").");
        }

        // Validate cabin class capacities
        long bookedBusiness = bookedSeats.stream()
                .filter(s -> s.getCabinClass() != null && s.getCabinClass().toLowerCase().contains("business"))
                .count();
        long bookedFirst = bookedSeats.stream()
                .filter(s -> s.getCabinClass() != null && s.getCabinClass().toLowerCase().contains("first"))
                .count();

        if (newAircraft.getBusinessSeats() != null && newAircraft.getBusinessSeats() < bookedBusiness) {
            throw new Exception("Cannot swap aircraft: Replacement aircraft has " + newAircraft.getBusinessSeats() +
                    " Business seats, but " + bookedBusiness + " passengers are booked in Business Class.");
        }
        if (newAircraft.getFirstClassSeats() != null && newAircraft.getFirstClassSeats() < bookedFirst) {
            throw new Exception("Cannot swap aircraft: Replacement aircraft has " + newAircraft.getFirstClassSeats() +
                    " First Class seats, but " + bookedFirst + " passengers are booked in First Class.");
        }

        // 2. Build the new seat map for the replacement aircraft
        List<FlightSeat> newSeats = buildSeatMap(flightInstance, newAircraftId, userId, newAircraft);
        if (newSeats.isEmpty()) {
            throw new Exception("Failed to generate seat layout for the replacement aircraft.");
        }

        // 3. Re-accommodate confirmed passengers into matching seats on the new aircraft
        Set<String> assignedNewSeatCodes = new HashSet<>();

        for (FlightSeat oldBooked : bookedSeats) {
            // Priority 1: Match exact seat code and cabin class
            FlightSeat match = newSeats.stream()
                    .filter(ns -> ns.getSeatCode().equalsIgnoreCase(oldBooked.getSeatCode()) &&
                            isCabinClassCompatible(ns.getCabinClass(), oldBooked.getCabinClass()) &&
                            !assignedNewSeatCodes.contains(ns.getSeatCode()))
                    .findFirst()
                    .orElse(null);

            // Priority 2: Match same cabin class
            if (match == null) {
                match = newSeats.stream()
                        .filter(ns -> isCabinClassCompatible(ns.getCabinClass(), oldBooked.getCabinClass()) &&
                                !assignedNewSeatCodes.contains(ns.getSeatCode()))
                        .findFirst()
                        .orElse(null);
            }

            // Priority 3: Any remaining available seat
            if (match == null) {
                match = newSeats.stream()
                        .filter(ns -> !assignedNewSeatCodes.contains(ns.getSeatCode()))
                        .findFirst()
                        .orElse(null);
            }

            if (match != null) {
                match.setIsAvailable(false);
                assignedNewSeatCodes.add(match.getSeatCode());
            }
        }

        // 4. Delete old seat map and save new seat map
        flightSeatRepository.deleteByFlightInstanceId(flightInstance.getId());
        flightSeatRepository.saveAll(newSeats);

        // 5. Update flight instance tail and seats
        flightInstance.setAircraftId(newAircraftId);
        flightInstance.setTotalSeats(newSeats.size());
        flightInstance.setAvailableSeats(newSeats.size() - confirmedPassengerCount);
        flightInstanceRepository.save(flightInstance);

        log.info("Equipment swap completed for flight instance {}: Re-accommodated {} confirmed passengers onto aircraft {}",
                flightInstance.getId(), confirmedPassengerCount, newAircraft.getCode());
    }

    @Override
    @Transactional
    public FlightSeatResponse reserveSeat(Long seatId) throws Exception {
        // 1. Fetch the physical seat
        FlightSeat seat = flightSeatRepository.findById(seatId)
                .orElseThrow(() -> new Exception("Seat not found with ID: " + seatId));

        // 2. Business Logic Validation
        if (!seat.getIsAvailable()) {
            // Note: This block executes if someone booked it hours ago
            throw new Exception("This seat is no longer available.");
        }
        // 3. The Lock
        seat.setIsAvailable(false);
        FlightSeat savedSeat;
        try {
            // 4. The Database Commit (Triggering the @Version check)
            savedSeat = flightSeatRepository.save(seat);

            // Hibernate actually defers the SQL execution until flush/commit.
            // In a strict transactional environment, we flush manually to force the version check right now.
            flightSeatRepository.flush();

        } catch (org.springframework.orm.ObjectOptimisticLockingFailureException e) {
            // Note: This block ONLY executes if two users clicked book at the exact same millisecond!
            throw new Exception("Sorry! Another user booked this seat just a millisecond before you.");
        }

        // 5. Update the Parent Cache
        FlightInstance flightInstance = flightInstanceRepository.findById(seat.getFlightInstance().getId()).orElseThrow(() -> new Exception("Flight instance not found"));
        flightInstance.setAvailableSeats(flightInstance.getAvailableSeats() - 1);
        flightInstanceRepository.save(flightInstance);
        // 6. Return the details to the Booking Service so it can calculate the final payment
        return FlightSeatResponse.builder()
                .id(savedSeat.getId())
                .seatCode(savedSeat.getSeatCode())
                .cabinClass(savedSeat.getCabinClass())
                .priceMultiplier(savedSeat.getPriceMultiplier())
                .isAvailable(savedSeat.getIsAvailable())
                .isExitRow(savedSeat.getIsExitRow())
                .hasExtraLegroom(savedSeat.getHasExtraLegroom())
                .isWindow(savedSeat.getIsWindow())
                .isAisle(savedSeat.getIsAisle())
                .flightInstanceId(savedSeat.getFlightInstance().getId())
                .build();
    }

    @Override
    @Transactional
    public FlightSeatResponse releaseSeat(Long seatId) throws Exception {
        FlightSeat seat = flightSeatRepository.findById(seatId)
                .orElseThrow(() -> new Exception("Seat not found with ID: " + seatId));

        if (Boolean.TRUE.equals(seat.getIsAvailable())) {
            return FlightSeatResponse.builder()
                    .id(seat.getId())
                    .seatCode(seat.getSeatCode())
                    .cabinClass(seat.getCabinClass())
                    .priceMultiplier(seat.getPriceMultiplier())
                    .isAvailable(seat.getIsAvailable())
                    .isExitRow(seat.getIsExitRow())
                    .hasExtraLegroom(seat.getHasExtraLegroom())
                    .isWindow(seat.getIsWindow())
                    .isAisle(seat.getIsAisle())
                    .flightInstanceId(seat.getFlightInstance().getId())
                    .build();
        }

        seat.setIsAvailable(true);
        FlightSeat savedSeat = flightSeatRepository.save(seat);
        flightSeatRepository.flush();

        FlightInstance flightInstance = flightInstanceRepository.findById(seat.getFlightInstance().getId())
                .orElseThrow(() -> new Exception("Flight instance not found"));
        int currentAvailable = flightInstance.getAvailableSeats() != null ? flightInstance.getAvailableSeats() : 0;
        int total = flightInstance.getTotalSeats() != null ? flightInstance.getTotalSeats() : currentAvailable + 1;
        flightInstance.setAvailableSeats(Math.min(total, currentAvailable + 1));
        flightInstanceRepository.save(flightInstance);

        return FlightSeatResponse.builder()
                .id(savedSeat.getId())
                .seatCode(savedSeat.getSeatCode())
                .cabinClass(savedSeat.getCabinClass())
                .priceMultiplier(savedSeat.getPriceMultiplier())
                .isAvailable(savedSeat.getIsAvailable())
                .isExitRow(savedSeat.getIsExitRow())
                .hasExtraLegroom(savedSeat.getHasExtraLegroom())
                .isWindow(savedSeat.getIsWindow())
                .isAisle(savedSeat.getIsAisle())
                .flightInstanceId(savedSeat.getFlightInstance().getId())
                .build();
    }

    @Override
    public List<FlightSeatResponse> getSeatMap(Long flightInstanceId) {
        List<FlightSeat> seats = flightSeatRepository.findByFlightInstanceId(flightInstanceId);
        if (seats.isEmpty()) {
            FlightInstance instance = flightInstanceRepository.findById(flightInstanceId).orElse(null);
            if (instance != null && instance.getAircraftId() != null) {
                generateSeatsForFlight(instance, instance.getAircraftId(), null);
                seats = flightSeatRepository.findByFlightInstanceId(flightInstanceId);
            }
        }
        return seats
                .stream()
                .map(seat -> FlightSeatResponse.builder()
                        .id(seat.getId())
                        .flightInstanceId(seat.getFlightInstance().getId())
                        .seatCode(seat.getSeatCode())
                        .cabinClass(seat.getCabinClass())
                        .priceMultiplier(seat.getPriceMultiplier())
                        .isAvailable(seat.getIsAvailable())
                        .isExitRow(seat.getIsExitRow())
                        .hasExtraLegroom(seat.getHasExtraLegroom())
                        .isWindow(seat.getIsWindow())
                        .isAisle(seat.getIsAisle())
                        .build())
                .toList();
    }

    @Override
    @Transactional
    public void deleteSeatsByFlightInstance(Long flightInstanceId) {
        flightSeatRepository.deleteByFlightInstanceId(flightInstanceId);
    }
}
