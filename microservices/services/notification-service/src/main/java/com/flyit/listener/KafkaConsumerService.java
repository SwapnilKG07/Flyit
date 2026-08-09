package com.flyit.listener;
import com.flyit.factory.NotificationFactory;
import com.flyit.payload.event.BookingConfirmedEvent;
import com.flyit.strategy.NotificationStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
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

            // 1. Deserialize the JSON back into our Java Object
            BookingConfirmedEvent event = objectMapper.readValue(eventJson, BookingConfirmedEvent.class);

            // 2. Ask the Factory for the correct Strategy based on the user's preference
            NotificationStrategy strategy = notificationFactory.getStrategy(event.getNotificationPreference());

            // 3. Execute!
            strategy.sendNotification(event);

        } catch (Exception e) {
            log.error("Failed to process notification event", e);
        }
    }
}
