package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.ReservationDTO;
import com.altairis.backoffice.entity.Hotel;
import com.altairis.backoffice.entity.Reservation;
import com.altairis.backoffice.entity.RoomType;
import com.altairis.backoffice.exception.ResourceNotFoundException;
import com.altairis.backoffice.repository.HotelRepository;
import com.altairis.backoffice.repository.ReservationRepository;
import com.altairis.backoffice.repository.RoomTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final HotelRepository hotelRepository;
    private final RoomTypeRepository roomTypeRepository;

    @Transactional(readOnly = true)
    public Page<ReservationDTO> search(Reservation.Status status, Long hotelId, LocalDate dateFrom, LocalDate dateTo, Pageable pageable) {
        return reservationRepository.search(status, hotelId, dateFrom, dateTo, pageable)
                .map(this::toDTO);
    }

    @Transactional(readOnly = true)
    public ReservationDTO findById(Long id) {
        return toDTO(reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation", id)));
    }

    @Transactional
    public ReservationDTO create(ReservationDTO dto) {
        Hotel hotel = hotelRepository.findById(dto.getHotelId())
                .orElseThrow(() -> new ResourceNotFoundException("Hotel", dto.getHotelId()));
        RoomType roomType = roomTypeRepository.findById(dto.getRoomTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("RoomType", dto.getRoomTypeId()));

        if (dto.getCheckOut().isBefore(dto.getCheckIn()) || dto.getCheckOut().isEqual(dto.getCheckIn())) {
            throw new IllegalArgumentException("Check-out date must be after check-in date");
        }

        Reservation reservation = Reservation.builder()
                .hotel(hotel)
                .roomType(roomType)
                .guestName(dto.getGuestName())
                .guestEmail(dto.getGuestEmail())
                .checkIn(dto.getCheckIn())
                .checkOut(dto.getCheckOut())
                .numberOfRooms(dto.getNumberOfRooms() != null ? dto.getNumberOfRooms() : 1)
                .totalPrice(dto.getTotalPrice())
                .status(dto.getStatus() != null ? dto.getStatus() : Reservation.Status.PENDING)
                .build();

        return toDTO(reservationRepository.save(reservation));
    }

    @Transactional
    public ReservationDTO update(Long id, ReservationDTO dto) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation", id));

        if (dto.getHotelId() != null) {
            Hotel hotel = hotelRepository.findById(dto.getHotelId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hotel", dto.getHotelId()));
            reservation.setHotel(hotel);
        }
        if (dto.getRoomTypeId() != null) {
            RoomType roomType = roomTypeRepository.findById(dto.getRoomTypeId())
                    .orElseThrow(() -> new ResourceNotFoundException("RoomType", dto.getRoomTypeId()));
            reservation.setRoomType(roomType);
        }

        reservation.setGuestName(dto.getGuestName());
        reservation.setGuestEmail(dto.getGuestEmail());
        reservation.setCheckIn(dto.getCheckIn());
        reservation.setCheckOut(dto.getCheckOut());
        if (dto.getNumberOfRooms() != null) {
            reservation.setNumberOfRooms(dto.getNumberOfRooms());
        }
        reservation.setTotalPrice(dto.getTotalPrice());
        if (dto.getStatus() != null) {
            reservation.setStatus(dto.getStatus());
        }

        return toDTO(reservationRepository.save(reservation));
    }

    @Transactional
    public void delete(Long id) {
        if (!reservationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Reservation", id);
        }
        reservationRepository.deleteById(id);
    }

    private ReservationDTO toDTO(Reservation r) {
        return ReservationDTO.builder()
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
                .build();
    }
}
