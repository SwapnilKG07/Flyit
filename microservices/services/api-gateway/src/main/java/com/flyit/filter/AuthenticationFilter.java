package com.flyit.filter;

import com.flyit.util.JwtUtil;
import io.jsonwebtoken.Claims;
import org.jspecify.annotations.NonNull;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class AuthenticationFilter extends AbstractGatewayFilterFactory<AuthenticationFilter.Config> {

    @Autowired
    private RouteValidator validator;
    @Autowired
    private JwtUtil jwtUtil;

    public AuthenticationFilter() {
        super(Config.class);
    }

    public static class Config {
    }

    @Override
    public GatewayFilter apply(@NonNull Config config) {
        return ((exchange, chain) -> {
            if (validator.isSecured.test(exchange.getRequest())) {
                
                // Allow CORS preflight requests to pass through without authentication
                if (exchange.getRequest().getMethod().name().equals("OPTIONS")) {
                    return chain.filter(exchange);
                }

                String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);

                if (authHeader == null) {
                    exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                    return exchange.getResponse().setComplete();
                }

                if (authHeader.startsWith("Bearer ")) {
                    authHeader = authHeader.substring(7);
                }
                try {
                    jwtUtil.validateToken(authHeader);
                    Claims claims = jwtUtil.extractAllClaims(authHeader);

                    // Note: "userid" is lowercase because that's how it's serialized in the JWT you pasted earlier
                    String userId = String.valueOf(claims.get("userid"));
                    String role = claims.get("authorities", String.class);
                    String email = claims.get("email", String.class);
                    if (email == null) {
                        email = claims.getSubject();
                    }

                    final String userEmail = email;

                    org.springframework.http.server.reactive.ServerHttpRequest modifiedRequest = exchange.getRequest()
                            .mutate()
                            .headers(httpHeaders -> {
                                httpHeaders.set("X-User-Id", userId);
                                httpHeaders.set("X-User-Role", role != null ? role : "");
                                if (userEmail != null) {
                                    httpHeaders.set("X-User-Email", userEmail);
                                }
                            })
                            .build();

                    return chain.filter(exchange.mutate().request(modifiedRequest).build());

                } catch (Exception e) {
                    exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                    return exchange.getResponse().setComplete();
                }
            }
            return chain.filter(exchange);
        });
    }
}