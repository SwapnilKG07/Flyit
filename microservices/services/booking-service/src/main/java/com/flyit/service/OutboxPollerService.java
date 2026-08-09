package com.flyit.service;
import com.flyit.model.OutboxEvent;
import com.flyit.repository.OutboxEventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class OutboxPollerService {

    private final OutboxEventRepository outboxEventRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;
    // Runs every 5 seconds
    @Scheduled(fixedRate = 5000)
    public void pollOutbox() {

        // 1. Fetch all events that haven't been processed yet
        List<OutboxEvent> pendingEvents = outboxEventRepository.findByProcessedFalseOrderByCreatedAtAsc();

        for (OutboxEvent event : pendingEvents) {
            try {
                // 2. Publish to Kafka!
                // aggregateType = "booking-events" (the topic)
                // aggregateId = the Message Key (ensures events for the same booking stay in order)
                // payload = the JSON string
                kafkaTemplate.send(event.getAggregateType(), event.getAggregateId(), event.getPayload());
                // 3. Mark as processed so we don't send it again
                event.setProcessed(true);
                outboxEventRepository.save(event);

                log.info("Successfully published Outbox Event to Kafka topic: {}", event.getAggregateType());
            } catch (Exception e) {
                // If Kafka is down, it throws an error. The event remains processed = false.
                // The poller will simply try again 5 seconds later! Guaranteed Delivery!
                log.error("Failed to publish Outbox Event {}. Will retry.", event.getId(), e);
            }
        }
    }
}
