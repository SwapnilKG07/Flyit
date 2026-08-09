package com.flyit.strategy;

import com.flyit.payload.event.BookingConfirmedEvent;
import com.flyit.enums.NotificationType;

public interface NotificationStrategy {
    // The contract for sending a notification
    void sendNotification(BookingConfirmedEvent event);

    // Identifies which type of notification this strategy handles
    NotificationType getStrategyType();
}