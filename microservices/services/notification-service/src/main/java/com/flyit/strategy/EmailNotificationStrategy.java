package com.flyit.strategy;

import com.flyit.payload.event.BookingConfirmedEvent;
import com.flyit.enums.NotificationType;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailNotificationStrategy implements NotificationStrategy {

    @Override
    public void sendNotification(BookingConfirmedEvent event) {
        log.info("[EMAIL] Sending boarding pass to User {} for Booking {}",
                event.getUserId(), event.getBookingReference());
    }

    @Override
    public NotificationType getStrategyType() {
        return NotificationType.EMAIL;
    }
}