package com.altairis.backoffice.repository;

import com.altairis.backoffice.entity.Availability;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AvailabilityRepository extends JpaRepository<Availability, Long> {

    Optional<Availability> findByRoomTypeIdAndDate(Long roomTypeId, LocalDate date);

    @Query("SELECT a FROM Availability a JOIN a.roomType rt WHERE " +
            "(:roomTypeId IS NULL OR rt.id = :roomTypeId) AND " +
            "(:hotelId IS NULL OR rt.hotel.id = :hotelId) AND " +
            "(:dateFrom IS NULL OR a.date >= :dateFrom) AND " +
            "(:dateTo IS NULL OR a.date <= :dateTo)")
    Page<Availability> search(
            @Param("roomTypeId") Long roomTypeId,
            @Param("hotelId") Long hotelId,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo,
            Pageable pageable);

    @Query("SELECT COALESCE(SUM(a.availableRooms), 0) FROM Availability a WHERE a.date = :date")
    int sumAvailableRoomsByDate(@Param("date") LocalDate date);

    @Query("SELECT a FROM Availability a WHERE a.roomType.id = :roomTypeId AND a.date BETWEEN :from AND :to")
    List<Availability> findByRoomTypeIdAndDateBetween(
            @Param("roomTypeId") Long roomTypeId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to);
}
