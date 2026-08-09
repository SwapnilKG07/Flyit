package com.flyit.repository;

import com.flyit.model.OutboxEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OutboxEventRepository extends JpaRepository<OutboxEvent, Long> {

    // The Poller will use this to find all events that haven't been sent to Kafka yet
    List<OutboxEvent> findByProcessedFalseOrderByCreatedAtAsc();
}