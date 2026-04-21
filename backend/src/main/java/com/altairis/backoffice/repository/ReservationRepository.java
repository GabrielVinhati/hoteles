package com.altairis.backoffice.repository;

import com.altairis.backoffice.entity.Reservation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    @Query("SELECT r FROM Reservation r WHERE " +
            "(:status IS NULL OR r.status = :status) AND " +
            "(:hotelId IS NULL OR r.hotel.id = :hotelId) AND " +
            "(:dateFrom IS NULL OR r.checkIn >= :dateFrom) AND " +
            "(:dateTo IS NULL OR r.checkOut <= :dateTo)")
    Page<Reservation> search(
            @Param("status") Reservation.Status status,
            @Param("hotelId") Long hotelId,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo,
            Pageable pageable);

    long countByStatus(Reservation.Status status);

    List<Reservation> findTop10ByOrderByCreatedAtDesc();

    @Query("SELECT COALESCE(SUM(r.numberOfRooms), 0) FROM Reservation r " +
            "WHERE r.checkIn <= :date AND r.checkOut > :date " +
            "AND r.status IN ('CONFIRMED', 'CHECKED_IN')")
    int countOccupiedRoomsForDate(@Param("date") LocalDate date);
}
