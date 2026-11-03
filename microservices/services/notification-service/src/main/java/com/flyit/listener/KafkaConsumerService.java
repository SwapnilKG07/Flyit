package com.flyit.listener;

import com.flyit.enums.NotificationType;
import com.flyit.factory.NotificationFactory;
import com.flyit.payload.event.BookingConfirmedEvent;
import com.flyit.strategy.NotificationStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
@RequiredArgsConstructor
@Slf4j
public class KafkaConsumerService {

    private final NotificationFactory notificationFactory;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "booking-events", groupId = "notification-group")
    public void consumeBookingEvent(String eventJson) {
        try {
            log.info("Received Kafka Event: {}", eventJson);

            JsonNode rootNode = objectMapper.readTree(eventJson);

            // Handle booking cancellation events
            if (rootNode.has("status") && "CANCELLED".equalsIgnoreCase(rootNode.get("status").asText())) {
                String pnr = rootNode.has("bookingReference") ? rootNode.get("bookingReference").asText() : "UNKNOWN";
                Long userId = rootNode.has("userId") ? rootNode.get("userId").asLong() : null;
                log.info("[NOTIFICATION] Booking Cancellation processed for User {}: PNR {} has been cancelled and refunded.",
                        userId, pnr);
                return;
            }

            // 1. Deserialize the JSON back into our Java Object
            BookingConfirmedEvent event = objectMapper.readValue(eventJson, BookingConfirmedEvent.class);

            // 2. Ask the Factory for the correct Strategy based on the user's preference (defaulting to EMAIL)
            NotificationType type = event.getNotificationPreference() != null
                    ? event.getNotificationPreference()
                    : NotificationType.EMAIL;

            NotificationStrategy strategy = notificationFactory.getStrategy(type);

            // 3. Execute!
            strategy.sendNotification(event);

        } catch (Exception e) {
            log.error("Failed to process notification event: {}", eventJson, e);
        }
    }
}
