package com.flyit.repository;

import com.flyit.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUserIdOrderByIdDesc(Long userId);
    List<Booking> findTop10ByOrderByIdDesc();
    List<Booking> findTop10ByAirlineIdOrderByIdDesc(Long airlineId);
    Optional<Booking> findByBookingReference(String bookingReference);
    Optional<Booking> findByIdAndUserId(Long id, Long userId);
    long countByStatus(String status);
    long countByStatusAndAirlineId(String status, Long airlineId);
    long countByAirlineId(Long airlineId);

    @Query("SELECT COALESCE(SUM(b.totalPrice), 0.0) FROM Booking b WHERE b.status = 'CONFIRMED'")
    Double sumConfirmedRevenue();

    @Query("SELECT COALESCE(SUM(b.totalPrice), 0.0) FROM Booking b WHERE b.status = 'CONFIRMED' AND b.airlineId = :airlineId")
    Double sumConfirmedRevenueByAirline(@Param("airlineId") Long airlineId);

    boolean existsByPaymentTransactionId(String paymentTransactionId);
}
