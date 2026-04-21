package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.DashboardDTO;
import com.altairis.backoffice.dto.ReservationDTO;
import com.altairis.backoffice.entity.Reservation;
import com.altairis.backoffice.repository.AvailabilityRepository;
import com.altairis.backoffice.repository.HotelRepository;
import com.altairis.backoffice.repository.ReservationRepository;
import com.altairis.backoffice.repository.RoomTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final HotelRepository hotelRepository;
    private final RoomTypeRepository roomTypeRepository;
    private final ReservationRepository reservationRepository;
    private final AvailabilityRepository availabilityRepository;

    @Transactional(readOnly = true)
    public DashboardDTO getDashboard() {
        long totalHotels = hotelRepository.count();
        long totalRoomTypes = roomTypeRepository.count();
        long totalReservations = reservationRepository.count();

        Map<String, Long> reservationsByStatus = new LinkedHashMap<>();
        for (Reservation.Status status : Reservation.Status.values()) {
            reservationsByStatus.put(status.name(), reservationRepository.countByStatus(status));
        }

        List<ReservationDTO> recentReservations = reservationRepository.findTop10ByOrderByCreatedAtDesc()
                .stream()
                .map(r -> ReservationDTO.builder()
                        .id(r.getId())
                        .hotelId(r.getHotel().getId())
                        .hotelName(r.getHotel().getName())
                        .roomTypeId(r.getRoomType().getId())
                        .roomTypeName(r.getRoomType().getName())
                        .guestName(r.getGuestName())
                        .guestEmail(r.getGuestEmail())
                        .checkIn(r.getCheckIn())
                        .checkOut(r.getCheckOut())
                        .numberOfRooms(r.getNumberOfRooms())
                        .totalPrice(r.getTotalPrice())
                        .status(r.getStatus())
                        .createdAt(r.getCreatedAt())
                        .updatedAt(r.getUpdatedAt())
                        .build())
                .toList();

        LocalDate today = LocalDate.now();
        int totalAvailableToday = availabilityRepository.sumAvailableRoomsByDate(today);
        int occupiedToday = reservationRepository.countOccupiedRoomsForDate(today);
        double occupancyRate = 0.0;
        if (totalAvailableToday + occupiedToday > 0) {
            occupancyRate = Math.round((double) occupiedToday / (totalAvailableToday + occupiedToday) * 10000.0) / 100.0;
        }

        return DashboardDTO.builder()
                .totalHotels(totalHotels)
                .totalRoomTypes(totalRoomTypes)
                .totalReservations(totalReservations)
                .reservationsByStatus(reservationsByStatus)
                .recentReservations(recentReservations)
                .occupancyRate(occupancyRate)
                .build();
    }
}
