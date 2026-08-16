package com.flyit.service.impl;

import com.flyit.client.AirlineClient;
import com.flyit.model.FlightInstance;
import com.flyit.model.FlightSeat;
import com.flyit.payload.response.FlightSeatResponse;
import com.flyit.payload.response.SeatMapResponse;
import com.flyit.repository.FlightSeatRepository;
import com.flyit.repository.FlightInstanceRepository;
import com.flyit.service.FlightSeatService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FlightSeatServiceImpl implements FlightSeatService {
    private final FlightSeatRepository flightSeatRepository;
    private final AirlineClient airlineClient; // Move the client here!
    private final FlightInstanceRepository flightInstanceRepository;
    @Override
    public void generateSeatsForFlight(FlightInstance flightInstance, Long aircraftId, Long userId) {
        SeatMapResponse blueprint = airlineClient.getAircraftSeatMap(aircraftId, userId);
        List<FlightSeat> generatedSeats = new ArrayList<>();
        for (SeatMapResponse.DeckDTO deck:blueprint.getDecks()){
            for (SeatMapResponse.CabinDTO cabin : deck.getCabins()) {
                // Dynamic pricing multiplier logic
                double multiplier = 1.0;
                String cabinName = cabin.getName().toLowerCase();
                if (cabinName.contains("business")) multiplier = 3.0;
                else if (cabinName.contains("premium")) multiplier = 1.5;
                else if (cabinName.contains("first")) multiplier = 5.0;
                for (SeatMapResponse.RowDTO row : cabin.getRows()) {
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
        // Save them all in ONE massive, lightning-fast batch insert!
        flightSeatRepository.saveAll(generatedSeats);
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
        // (Assuming you inject flightInstanceService into this class)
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
    public List<FlightSeatResponse> getSeatMap(Long flightInstanceId) {
        return flightSeatRepository.findByFlightInstanceId(flightInstanceId)
                .stream()
                .map(seat -> FlightSeatResponse.builder()
                        .id(seat.getId())
                        .flightInstanceId(seat.getFlightInstance().getId()) // Maps the parent ID
                        .seatCode(seat.getSeatCode())
                        .cabinClass(seat.getCabinClass())
                        .priceMultiplier(seat.getPriceMultiplier()) // Crucial for frontend pricing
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
