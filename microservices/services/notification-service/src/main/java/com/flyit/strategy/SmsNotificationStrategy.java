package com.flyit.strategy;

import com.flyit.enums.NotificationType;
import com.flyit.payload.event.BookingConfirmedEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class SmsNotificationStrategy implements NotificationStrategy {

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    public void sendNotification(BookingConfirmedEvent event) {
        String message = String.format(
                "Flyit Alert: Booking CONFIRMED! PNR: %s. Amount Paid: ₹%.2f. Manage your trip at: %s/manage-booking?pnr=%s",
                event.getBookingReference(),
                event.getTotalPrice() != null ? event.getTotalPrice() : 0.0,
                frontendUrl,
                event.getBookingReference()
        );

        log.info("[SMS DISPATCH] User {}: \"{}\"", event.getUserId(), message);
    }

    @Override
    public NotificationType getStrategyType() {
        return NotificationType.SMS;
    }
}
