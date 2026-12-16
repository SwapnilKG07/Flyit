FROM maven:3.9-eclipse-temurin-26 AS builder
WORKDIR /workspace

# Copy POM manifests first for dependency layer caching
COPY pom.xml .
COPY common-lib/pom.xml common-lib/pom.xml
COPY cloud/pom.xml cloud/pom.xml
COPY services/pom.xml services/pom.xml
COPY services/discovery-server/pom.xml services/discovery-server/pom.xml
COPY services/api-gateway/pom.xml services/api-gateway/pom.xml
COPY services/user-service/pom.xml services/user-service/pom.xml
COPY services/location-service/pom.xml services/location-service/pom.xml
COPY services/airline-core-service/pom.xml services/airline-core-service/pom.xml
COPY services/flight-ops-service/pom.xml services/flight-ops-service/pom.xml
COPY services/pricing-service/pom.xml services/pricing-service/pom.xml
COPY services/booking-service/pom.xml services/booking-service/pom.xml
COPY services/notification-service/pom.xml services/notification-service/pom.xml

# Pre-fetch dependencies (best effort; resolves remaining transitive deps during package)
RUN mvn -B dependency:go-offline || true

# Build all modules once so Docker shares this layer across every microservice
COPY common-lib/src common-lib/src
COPY services services
RUN mvn -B clean package -DskipTests

FROM eclipse-temurin:26-jre AS runtime
ARG SERVICE_NAME
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system spring \
    && useradd --system --gid spring spring

COPY --from=builder /workspace/services/${SERVICE_NAME}/target/*-SNAPSHOT.jar /app/app.jar
RUN chown spring:spring /app/app.jar

USER spring:spring
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75.0 -XX:+UseG1GC"
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar /app/app.jar"]
