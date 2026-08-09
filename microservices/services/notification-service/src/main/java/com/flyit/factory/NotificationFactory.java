package com.flyit.factory;

import com.flyit.enums.NotificationType;
import com.flyit.strategy.NotificationStrategy;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class NotificationFactory {

    private final Map<NotificationType, NotificationStrategy> strategyMap;

    // Spring Boot automatically injects a List of all classes that implement NotificationStrategy
    public NotificationFactory(List<NotificationStrategy> strategies) {
        this.strategyMap = strategies.stream()
                .collect(Collectors.toMap(NotificationStrategy::getStrategyType, strategy -> strategy));
    }

    public NotificationStrategy getStrategy(NotificationType type) {
        NotificationStrategy strategy = strategyMap.get(type);
        if (strategy == null) {
            throw new IllegalArgumentException("No notification strategy found for type: " + type);
        }
        return strategy;
    }
}