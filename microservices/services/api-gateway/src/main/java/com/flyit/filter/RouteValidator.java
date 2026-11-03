package com.flyit.filter;

import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.function.Predicate;

@Component
public class RouteValidator {
    public static final List<String> openApiEndpoints = List.of(
            "/auth/signup",
            "/auth/login",
            "/eureka",
            "/api/cities",
            "/api/airports",
            "/api/flight-instance/search",
            "/api/seats/flight/",
            "/api/bookings/reference",
            "/api/bookings/holds",
            "/api/pricing"
    );

    public Predicate<ServerHttpRequest> isSecured = request -> {
        String path = request.getURI().getPath();
        String method = request.getMethod() != null ? request.getMethod().name() : "";

        // Allow GET /api/flight-instance/{id} for viewing flight details during booking
        if ("GET".equalsIgnoreCase(method) && path.matches("^/api/flight-instance/\\d+$")) {
            return false;
        }

        return openApiEndpoints
                .stream()
                .noneMatch(path::contains);
    };
}
