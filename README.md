# Flyit — Distributed Airline Operations & Flight Booking Platform

Flyit is a full-stack, event-driven microservices airline operations and flight reservation platform built with **Java / Spring Boot**, **React / TypeScript**, **MySQL**, **Redis**, **Apache Kafka**, and **Razorpay Checkout**.

It supports two personas across one unified system:
- **Passengers**: Flight search, multi-passenger interactive seat selection with 10-minute Redis seat holds, dynamic fare & ancillary baggage calculation, Razorpay checkout with server-side signature verification, printable E-tickets, and self-service booking cancellation with automated refunds.
- **Airline Owners & System Admins**: Airline onboarding, fleet & cabin/seat-map management, route/schedule/instance lifecycle (with schedule termination & cascade updates), and equipment-swap passenger re-accommodation.

---

## Architecture Overview

```text
React + TypeScript SPA (:5173)
         │
         ▼
Spring Cloud API Gateway (:8080)  ── JWT AuthFilter (X-User-Id / X-User-Role)
         │
         ├── Eureka Discovery Server (:8761)
         │
         ├── user-service (:5001)          [MySQL: flyit_user_db]
         ├── airline-core-service (:5002)  [MySQL: flyit_airline_db]
         ├── booking-service (:5003)       [MySQL: flyit_booking_db, Redis, Kafka Producer, Razorpay]
         ├── location-service (:5004)      [MySQL: flyit_location_db, Redis Cache]
         ├── flight-ops-service (:5005)    [MySQL: flyit_airline_flight_db]
         ├── pricing-service (:5006)       [Dynamic occupancy & urgency surge pricing]
         └── notification-service (:5007)  [Kafka Consumer -> Email/SMS strategies]
```

### Key Engineering Patterns Implemented
- **Two-Tier Concurrency Control (Anti Double-Booking)**:
  - *Soft Lock*: Redis `SETNX` (`setIfAbsent`) temporary 10-minute seat holds with user-ownership checks before releasing holds (`RedisLockService`).
  - *Hard Lock*: JPA `@Version` optimistic locking on `FlightSeat` rows in MySQL (`flight-ops-service`).
- **Saga Compensation Pattern**:
  - Multi-passenger seat locks across Feign (`booking-service` -> `flight-ops-service`) are tracked and rolled back via compensating `releaseSeat` calls—plus automatic Razorpay refunds—if any downstream seat lock or database persistence fails.
- **Transactional Outbox + Kafka Events**:
  - Booking confirmations and cancellations persist an `OutboxEvent` atomically inside the same MySQL transaction as the `Booking`, polled by `OutboxPollerService` and published to Kafka (`booking-events`) for decoupled dispatch in `notification-service` (Factory + Strategy patterns).
- **Resilience4j Circuit Breaker**:
  - `PricingDelegate` wraps dynamic pricing lookups with a circuit breaker that degrades gracefully to base fares when `pricing-service` is unavailable.
- **Server-Verified Razorpay Integration**:
  - `POST /api/bookings/payment/create-order` computes authoritative INR totals (converted to paise) on the server, verifies HMAC-SHA256 payment signatures on `POST /api/bookings/confirm` with `paymentTransactionId` idempotency checks, and issues automatic refunds on booking cancellations or Saga rollbacks.

---

## Tech Stack

- **Backend**: Java, Spring Boot `4.1.0`, Spring Cloud `2025.1.2` (Gateway, Netflix Eureka, OpenFeign, Resilience4j), Spring Data JPA, Spring Security (JWT + BCrypt), Zipkin distributed tracing
- **Datastores & Messaging**: MySQL, Redis, Apache Kafka
- **Payments**: Razorpay Orders & Refunds API (`razorpay-java`)
- **Frontend**: React 19, TypeScript, Vite, TailwindCSS, HeroUI / React Aria, React Hook Form + Zod, TanStack Table, Axios

---

## Microservices & Ports

| Service | Port | Responsibility |
| :--- | :---: | :--- |
| `discovery-server` | `8761` | Eureka service registry |
| `api-gateway` | `8080` | Routing, CORS, stateless JWT validation & header propagation |
| `user-service` | `5001` | Registration, login, JWT issuance, RBAC (`ROLE_USER`, `ROLE_AIRLINE_OWNER`, `ROLE_SYSTEM_ADMIN`) |
| `airline-core-service` | `5002` | Airline onboarding, aircraft fleet & cabin layout templates |
| `booking-service` | `5003` | Redis seat holds, Razorpay orders/verification/refunds, Saga orchestration, Outbox poller |
| `location-service` | `5004` | Cities, airports, timezones, Redis caching |
| `flight-ops-service` | `5005` | Routes, recurring schedules, flight instances, seat maps, equipment swaps |
| `pricing-service` | `5006` | Occupancy (>80%) & departure-urgency (<3 days) dynamic fare quotes |
| `notification-service` | `5007` | Kafka consumer (`booking-events`) with HTML email & SMS notification strategies |

---

## Running the Project

### 1. Configure Environment Variables
Copy `.env.example` to `.env` at the repository root and set `DB_PASSWORD`, `JWT_SECRET` (at least 32 characters), and optionally your Razorpay Test Mode keys:

```bash
cp .env.example .env
```

*(Spring Boot services load `.env` automatically for local Maven runs, and Docker Compose reads `.env` at startup.)*

---

### Option A: Containerized Backend with Docker Compose (Recommended)

Spins up **MySQL 8.4** (auto-initializing all 5 schemas via `docker/mysql/init.sql`), **Redis**, **Apache Kafka (KRaft)**, **Zipkin**, and all **9 Spring Boot microservices**:

```bash
docker compose up -d --build
```

Verify services are healthy and registered:
- **API Gateway:** `http://localhost:8080`
- **Eureka Dashboard:** `http://localhost:8761`
- **Zipkin Tracing UI:** `http://localhost:9411`

Useful commands:
```bash
docker compose ps                  # Check container health
docker compose logs -f booking-service
docker compose down                # Stop containers (preserves DB & Kafka volumes)
```

*(Note: For cloud VMs with 4 GB RAM, the compose file defaults each Spring service to `-Xms96m -Xmx224m` / `-Xmx256m`, overridable via `SPRING_JAVA_OPTS`.)*

---

### Option B: Run Backend Locally via Maven

#### Prerequisites
- **Java 26** & **Maven 3.9+**
- **MySQL 8+**, **Redis**, **Apache Kafka** (plus **Zipkin** optional on `:9411`)

#### Build Shared Library & Services
```bash
cd microservices/common-lib
mvn clean install -DskipTests

cd ..
mvn compile -DskipTests
```

Start the services in order:
1. `discovery-server` (`8761`)
2. `api-gateway` (`8080`)
3. Domain services (`user-service`, `location-service`, `airline-core-service`, `flight-ops-service`, `pricing-service`, `booking-service`, `notification-service`)

---

### Frontend Setup (`flyit-frontend`)
```bash
cd flyit-frontend
npm install
npm run dev
```

Open `http://localhost:5173`. When deploying the frontend separately (e.g. Vercel / Render Static Site), set `VITE_API_BASE_URL` to your API Gateway URL and add your frontend origin to `CORS_ALLOWED_ORIGINS` and `FRONTEND_URL` in `.env`.
