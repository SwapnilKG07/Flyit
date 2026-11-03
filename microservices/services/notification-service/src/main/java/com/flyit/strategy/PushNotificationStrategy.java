package com.flyit.strategy;

import com.flyit.enums.NotificationType;
import com.flyit.payload.event.BookingConfirmedEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class PushNotificationStrategy implements NotificationStrategy {

    @Override
    public void sendNotification(BookingConfirmedEvent event) {
        log.info("[PUSH NOTIFICATION] User {}: \"Flyit: Flight booking confirmed! PNR: {}. Tap to view your digital boarding pass.\"",
                event.getUserId(), event.getBookingReference());
    }

    @Override
    public NotificationType getStrategyType() {
        return NotificationType.PUSH;
    }
}
