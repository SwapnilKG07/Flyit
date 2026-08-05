package com.flyit.payload.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatMapResponse {
    
    private Long aircraftId;
    private List<DeckDTO> decks;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DeckDTO {
        private Long id;
        private String name;
        private Integer level;
        private List<CabinDTO> cabins;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CabinDTO {
        private Long id;
        private String name;
        private List<RowDTO> rows;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RowDTO {
        private Long id;
        private Integer rowNumber;
        private Boolean isExitRow;
        private Boolean hasExtraLegroom;
        private List<SeatDTO> seats;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SeatDTO {
        private Long id;
        private String seatCode;
        private Boolean isWindow;
        private Boolean isAisle;
    }
}
