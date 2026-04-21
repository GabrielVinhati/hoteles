package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.ReservationDTO;
import com.altairis.backoffice.entity.Hotel;
import com.altairis.backoffice.entity.Reservation;
import com.altairis.backoffice.entity.RoomType;
import com.altairis.backoffice.exception.ResourceNotFoundException;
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
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock
    private ReservationRepository reservationRepository;

    @Mock
    private HotelRepository hotelRepository;

    @Mock
    private RoomTypeRepository roomTypeRepository;

    @InjectMocks
    private ReservationService reservationService;

    private Hotel sampleHotel;
    private RoomType sampleRoomType;
    private Reservation sampleReservation;
    private ReservationDTO sampleReservationDTO;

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

        sampleReservation = Reservation.builder()
                .id(1L)
                .hotel(sampleHotel)
                .roomType(sampleRoomType)
                .guestName("John Doe")
                .guestEmail("john.doe@example.com")
                .checkIn(LocalDate.of(2025, 6, 1))
                .checkOut(LocalDate.of(2025, 6, 5))
                .numberOfRooms(1)
                .totalPrice(new BigDecimal("480.00"))
                .status(Reservation.Status.PENDING)
                .createdAt(LocalDateTime.of(2025, 5, 20, 14, 30))
                .updatedAt(LocalDateTime.of(2025, 5, 20, 14, 30))
                .build();

        sampleReservationDTO = ReservationDTO.builder()
                .hotelId(1L)
                .roomTypeId(1L)
                .guestName("John Doe")
                .guestEmail("john.doe@example.com")
                .checkIn(LocalDate.of(2025, 6, 1))
                .checkOut(LocalDate.of(2025, 6, 5))
                .numberOfRooms(1)
                .totalPrice(new BigDecimal("480.00"))
                .status(Reservation.Status.PENDING)
                .build();
    }

    @Test
    @DisplayName("create - valid reservation returns DTO")
    void create_validReservation_returnsDTO() {
        when(hotelRepository.findById(1L)).thenReturn(Optional.of(sampleHotel));
        when(roomTypeRepository.findById(1L)).thenReturn(Optional.of(sampleRoomType));
        when(reservationRepository.save(any(Reservation.class))).thenReturn(sampleReservation);

        ReservationDTO result = reservationService.create(sampleReservationDTO);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getHotelId()).isEqualTo(1L);
        assertThat(result.getHotelName()).isEqualTo("Grand Hotel");
        assertThat(result.getRoomTypeId()).isEqualTo(1L);
        assertThat(result.getRoomTypeName()).isEqualTo("Standard Double");
        assertThat(result.getGuestName()).isEqualTo("John Doe");
        assertThat(result.getGuestEmail()).isEqualTo("john.doe@example.com");
        assertThat(result.getCheckIn()).isEqualTo(LocalDate.of(2025, 6, 1));
        assertThat(result.getCheckOut()).isEqualTo(LocalDate.of(2025, 6, 5));
        assertThat(result.getNumberOfRooms()).isEqualTo(1);
        assertThat(result.getTotalPrice()).isEqualByComparingTo(new BigDecimal("480.00"));
        assertThat(result.getStatus()).isEqualTo(Reservation.Status.PENDING);

        verify(hotelRepository).findById(1L);
        verify(roomTypeRepository).findById(1L);
        verify(reservationRepository).save(any(Reservation.class));
    }

    @Test
    @DisplayName("create - defaults numberOfRooms to 1 when null")
    void create_nullNumberOfRooms_defaultsToOne() {
        ReservationDTO dtoWithNullRooms = ReservationDTO.builder()
                .hotelId(1L)
                .roomTypeId(1L)
                .guestName("Jane Smith")
                .guestEmail("jane@example.com")
                .checkIn(LocalDate.of(2025, 7, 1))
                .checkOut(LocalDate.of(2025, 7, 3))
                .numberOfRooms(null)
                .totalPrice(new BigDecimal("240.00"))
                .status(null)
                .build();

        when(hotelRepository.findById(1L)).thenReturn(Optional.of(sampleHotel));
        when(roomTypeRepository.findById(1L)).thenReturn(Optional.of(sampleRoomType));
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(invocation -> {
            Reservation saved = invocation.getArgument(0);
            saved.setId(2L);
            saved.setHotel(sampleHotel);
            saved.setRoomType(sampleRoomType);
            return saved;
        });

        ReservationDTO result = reservationService.create(dtoWithNullRooms);

        assertThat(result).isNotNull();
        assertThat(result.getNumberOfRooms()).isEqualTo(1);
        assertThat(result.getStatus()).isEqualTo(Reservation.Status.PENDING);
    }

    @Test
    @DisplayName("create - checkOut before checkIn throws IllegalArgumentException")
    void create_checkOutBeforeCheckIn_throwsIllegalArgument() {
        ReservationDTO invalidDTO = ReservationDTO.builder()
                .hotelId(1L)
                .roomTypeId(1L)
                .guestName("John Doe")
                .guestEmail("john@example.com")
                .checkIn(LocalDate.of(2025, 6, 10))
                .checkOut(LocalDate.of(2025, 6, 5))
                .numberOfRooms(1)
                .totalPrice(new BigDecimal("200.00"))
                .build();

        when(hotelRepository.findById(1L)).thenReturn(Optional.of(sampleHotel));
        when(roomTypeRepository.findById(1L)).thenReturn(Optional.of(sampleRoomType));

        assertThatThrownBy(() -> reservationService.create(invalidDTO))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Check-out date must be after check-in date");

        verify(reservationRepository, never()).save(any(Reservation.class));
    }

    @Test
    @DisplayName("create - checkOut equals checkIn throws IllegalArgumentException")
    void create_checkOutEqualsCheckIn_throwsIllegalArgument() {
        LocalDate sameDate = LocalDate.of(2025, 6, 10);
        ReservationDTO invalidDTO = ReservationDTO.builder()
                .hotelId(1L)
                .roomTypeId(1L)
                .guestName("John Doe")
                .guestEmail("john@example.com")
                .checkIn(sameDate)
                .checkOut(sameDate)
                .numberOfRooms(1)
                .totalPrice(new BigDecimal("200.00"))
                .build();

        when(hotelRepository.findById(1L)).thenReturn(Optional.of(sampleHotel));
        when(roomTypeRepository.findById(1L)).thenReturn(Optional.of(sampleRoomType));

        assertThatThrownBy(() -> reservationService.create(invalidDTO))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Check-out date must be after check-in date");

        verify(reservationRepository, never()).save(any(Reservation.class));
    }

    @Test
    @DisplayName("create - non-existent hotel throws ResourceNotFoundException")
    void create_nonExistentHotel_throwsResourceNotFoundException() {
        ReservationDTO dto = ReservationDTO.builder()
                .hotelId(999L)
                .roomTypeId(1L)
                .guestName("John Doe")
                .checkIn(LocalDate.of(2025, 6, 1))
                .checkOut(LocalDate.of(2025, 6, 5))
                .build();

        when(hotelRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> reservationService.create(dto))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Hotel")
                .hasMessageContaining("999");

        verify(roomTypeRepository, never()).findById(anyLong());
        verify(reservationRepository, never()).save(any(Reservation.class));
    }

    @Test
    @DisplayName("create - non-existent room type throws ResourceNotFoundException")
    void create_nonExistentRoomType_throwsResourceNotFoundException() {
        ReservationDTO dto = ReservationDTO.builder()
                .hotelId(1L)
                .roomTypeId(999L)
                .guestName("John Doe")
                .checkIn(LocalDate.of(2025, 6, 1))
                .checkOut(LocalDate.of(2025, 6, 5))
                .build();

        when(hotelRepository.findById(1L)).thenReturn(Optional.of(sampleHotel));
        when(roomTypeRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> reservationService.create(dto))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("RoomType")
                .hasMessageContaining("999");

        verify(reservationRepository, never()).save(any(Reservation.class));
    }

    @Test
    @DisplayName("findById - existing reservation returns DTO")
    void findById_existingReservation_returnsDTO() {
        when(reservationRepository.findById(1L)).thenReturn(Optional.of(sampleReservation));

        ReservationDTO result = reservationService.findById(1L);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getHotelId()).isEqualTo(1L);
        assertThat(result.getHotelName()).isEqualTo("Grand Hotel");
        assertThat(result.getRoomTypeId()).isEqualTo(1L);
        assertThat(result.getRoomTypeName()).isEqualTo("Standard Double");
        assertThat(result.getGuestName()).isEqualTo("John Doe");
        assertThat(result.getGuestEmail()).isEqualTo("john.doe@example.com");
        assertThat(result.getCheckIn()).isEqualTo(LocalDate.of(2025, 6, 1));
        assertThat(result.getCheckOut()).isEqualTo(LocalDate.of(2025, 6, 5));
        assertThat(result.getStatus()).isEqualTo(Reservation.Status.PENDING);

        verify(reservationRepository).findById(1L);
    }

    @Test
    @DisplayName("findById - non-existent reservation throws ResourceNotFoundException")
    void findById_nonExistent_throwsResourceNotFoundException() {
        when(reservationRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> reservationService.findById(999L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Reservation")
                .hasMessageContaining("999");
    }

    @Test
    @DisplayName("delete - existing reservation succeeds")
    void delete_existingReservation_succeeds() {
        when(reservationRepository.existsById(1L)).thenReturn(true);
        doNothing().when(reservationRepository).deleteById(1L);

        reservationService.delete(1L);

        verify(reservationRepository).existsById(1L);
        verify(reservationRepository).deleteById(1L);
    }

    @Test
    @DisplayName("delete - non-existent reservation throws ResourceNotFoundException")
    void delete_nonExistent_throwsResourceNotFoundException() {
        when(reservationRepository.existsById(999L)).thenReturn(false);

        assertThatThrownBy(() -> reservationService.delete(999L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Reservation")
                .hasMessageContaining("999");

        verify(reservationRepository, never()).deleteById(anyLong());
    }
}
