package com.flyit.payload.event;

import com.flyit.enums.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingConfirmedEvent {

    private String bookingReference;
    private Long userId;
    private Double totalPrice;

    // This tells the GoF Factory which Strategy to instantiate!
    private NotificationType notificationPreference;
}