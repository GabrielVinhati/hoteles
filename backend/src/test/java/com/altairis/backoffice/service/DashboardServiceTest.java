package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.DashboardDTO;
import com.altairis.backoffice.entity.Hotel;
import com.altairis.backoffice.entity.Reservation;
import com.altairis.backoffice.entity.RoomType;
import com.altairis.backoffice.repository.AvailabilityRepository;
import com.altairis.backoffice.repository.HotelRepository;
import com.altairis.backoffice.repository.ReservationRepository;
import com.altairis.backoffice.repository.RoomTypeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock
    private HotelRepository hotelRepository;

    @Mock
    private RoomTypeRepository roomTypeRepository;

    @Mock
    private ReservationRepository reservationRepository;

    @Mock
    private AvailabilityRepository availabilityRepository;

    @InjectMocks
    private DashboardService dashboardService;

    private Hotel sampleHotel;
    private RoomType sampleRoomType;

    @BeforeEach
    void setUp() {
        sampleHotel = Hotel.builder()
                .id(1L)
                .name("Grand Hotel")
                .city("Madrid")
                .country("Spain")
                .stars(4)
                .active(true)
                .build();

        sampleRoomType = RoomType.builder()
                .id(1L)
                .hotel(sampleHotel)
                .name("Standard Double")
                .maxOccupancy(2)
                .basePricePerNight(new BigDecimal("120.00"))
                .build();
    }

    @Test
    @DisplayName("getDashboard - returns correct aggregations")
    void getDashboard_returnsCorrectAggregations() {
        // Arrange: totals
        when(hotelRepository.count()).thenReturn(5L);
        when(roomTypeRepository.count()).thenReturn(15L);
        when(reservationRepository.count()).thenReturn(120L);

        // Arrange: counts per status
        when(reservationRepository.countByStatus(Reservation.Status.PENDING)).thenReturn(10L);
        when(reservationRepository.countByStatus(Reservation.Status.CONFIRMED)).thenReturn(45L);
        when(reservationRepository.countByStatus(Reservation.Status.CANCELLED)).thenReturn(8L);
        when(reservationRepository.countByStatus(Reservation.Status.CHECKED_IN)).thenReturn(30L);
        when(reservationRepository.countByStatus(Reservation.Status.CHECKED_OUT)).thenReturn(27L);

        // Arrange: recent reservations
        Reservation recentReservation = Reservation.builder()
                .id(100L)
                .hotel(sampleHotel)
                .roomType(sampleRoomType)
                .guestName("Alice Wonderland")
                .guestEmail("alice@example.com")
                .checkIn(LocalDate.of(2025, 6, 1))
                .checkOut(LocalDate.of(2025, 6, 5))
                .numberOfRooms(2)
                .totalPrice(new BigDecimal("960.00"))
                .status(Reservation.Status.CONFIRMED)
                .createdAt(LocalDateTime.of(2025, 5, 28, 9, 0))
                .updatedAt(LocalDateTime.of(2025, 5, 28, 9, 0))
                .build();

        when(reservationRepository.findTop10ByOrderByCreatedAtDesc())
                .thenReturn(List.of(recentReservation));

        // Arrange: occupancy
        when(availabilityRepository.sumAvailableRoomsByDate(any(LocalDate.class))).thenReturn(80);
        when(reservationRepository.countOccupiedRoomsForDate(any(LocalDate.class))).thenReturn(20);

        // Act
        DashboardDTO result = dashboardService.getDashboard();

        // Assert: totals
        assertThat(result).isNotNull();
        assertThat(result.getTotalHotels()).isEqualTo(5L);
        assertThat(result.getTotalRoomTypes()).isEqualTo(15L);
        assertThat(result.getTotalReservations()).isEqualTo(120L);

        // Assert: status breakdown
        assertThat(result.getReservationsByStatus()).isNotNull();
        assertThat(result.getReservationsByStatus()).hasSize(5);
        assertThat(result.getReservationsByStatus().get("PENDING")).isEqualTo(10L);
        assertThat(result.getReservationsByStatus().get("CONFIRMED")).isEqualTo(45L);
        assertThat(result.getReservationsByStatus().get("CANCELLED")).isEqualTo(8L);
        assertThat(result.getReservationsByStatus().get("CHECKED_IN")).isEqualTo(30L);
        assertThat(result.getReservationsByStatus().get("CHECKED_OUT")).isEqualTo(27L);

        // Assert: recent reservations
        assertThat(result.getRecentReservations()).hasSize(1);
        assertThat(result.getRecentReservations().get(0).getId()).isEqualTo(100L);
        assertThat(result.getRecentReservations().get(0).getGuestName()).isEqualTo("Alice Wonderland");
        assertThat(result.getRecentReservations().get(0).getHotelName()).isEqualTo("Grand Hotel");
        assertThat(result.getRecentReservations().get(0).getRoomTypeName()).isEqualTo("Standard Double");
        assertThat(result.getRecentReservations().get(0).getStatus()).isEqualTo(Reservation.Status.CONFIRMED);

        // Assert: occupancy rate = 20 / (80 + 20) * 100 = 20.0%
        assertThat(result.getOccupancyRate()).isEqualTo(20.0);

        // Verify interactions
        verify(hotelRepository).count();
        verify(roomTypeRepository).count();
        verify(reservationRepository).count();
        verify(reservationRepository).findTop10ByOrderByCreatedAtDesc();
        verify(availabilityRepository).sumAvailableRoomsByDate(any(LocalDate.class));
        verify(reservationRepository).countOccupiedRoomsForDate(any(LocalDate.class));
    }

    @Test
    @DisplayName("getDashboard - zero available rooms yields 0% occupancy")
    void getDashboard_zeroRooms_yieldsZeroOccupancy() {
        when(hotelRepository.count()).thenReturn(0L);
        when(roomTypeRepository.count()).thenReturn(0L);
        when(reservationRepository.count()).thenReturn(0L);

        for (Reservation.Status status : Reservation.Status.values()) {
            when(reservationRepository.countByStatus(status)).thenReturn(0L);
        }

        when(reservationRepository.findTop10ByOrderByCreatedAtDesc()).thenReturn(List.of());
        when(availabilityRepository.sumAvailableRoomsByDate(any(LocalDate.class))).thenReturn(0);
        when(reservationRepository.countOccupiedRoomsForDate(any(LocalDate.class))).thenReturn(0);

        DashboardDTO result = dashboardService.getDashboard();

        assertThat(result.getTotalHotels()).isEqualTo(0L);
        assertThat(result.getTotalRoomTypes()).isEqualTo(0L);
        assertThat(result.getTotalReservations()).isEqualTo(0L);
        assertThat(result.getOccupancyRate()).isEqualTo(0.0);
        assertThat(result.getRecentReservations()).isEmpty();
    }
}
