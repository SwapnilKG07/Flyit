package com.flyit.payload.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatMapRequest {

    @Valid
    @NotNull(message = "Decks cannot be null")
    private List<DeckRequestDTO> decks;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DeckRequestDTO {
        @NotBlank(message = "Deck name is required")
        private String name;
        
        @NotNull(message = "Deck level is required")
        private Integer level;
        
        @Valid
        @NotNull(message = "Cabins cannot be null")
        private List<CabinRequestDTO> cabins;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CabinRequestDTO {
        @NotBlank(message = "Cabin name is required")
        private String name;
        
        @Valid
        @NotNull(message = "Rows cannot be null")
        private List<RowRequestDTO> rows;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RowRequestDTO {
        @NotNull(message = "Row number is required")
        private Integer rowNumber;
        
        @Builder.Default
        private Boolean isExitRow = false;
        
        @Builder.Default
        private Boolean hasExtraLegroom = false;
        
        @Valid
        @NotNull(message = "Seats cannot be null")
        private List<SeatRequestDTO> seats;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SeatRequestDTO {
        @NotBlank(message = "Seat code is required")
        private String seatCode;
        
        @Builder.Default
        private Boolean isWindow = false;
        
        @Builder.Default
        private Boolean isAisle = false;
    }
}
