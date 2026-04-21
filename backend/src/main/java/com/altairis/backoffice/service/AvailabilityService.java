package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.AvailabilityDTO;
import com.altairis.backoffice.entity.Availability;
import com.altairis.backoffice.entity.RoomType;
import com.altairis.backoffice.exception.ResourceNotFoundException;
import com.altairis.backoffice.repository.AvailabilityRepository;
import com.altairis.backoffice.repository.RoomTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AvailabilityService {

    private final AvailabilityRepository availabilityRepository;
    private final RoomTypeRepository roomTypeRepository;

    @Transactional(readOnly = true)
    public Page<AvailabilityDTO> search(Long roomTypeId, Long hotelId, LocalDate dateFrom, LocalDate dateTo, Pageable pageable) {
        return availabilityRepository.search(roomTypeId, hotelId, dateFrom, dateTo, pageable)
                .map(this::toDTO);
    }

    @Transactional(readOnly = true)
    public AvailabilityDTO findById(Long id) {
        return toDTO(availabilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Availability", id)));
    }

    @Transactional
    public AvailabilityDTO create(AvailabilityDTO dto) {
        RoomType roomType = roomTypeRepository.findById(dto.getRoomTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("RoomType", dto.getRoomTypeId()));

        availabilityRepository.findByRoomTypeIdAndDate(dto.getRoomTypeId(), dto.getDate())
                .ifPresent(existing -> {
                    throw new IllegalArgumentException(
                            "Availability already exists for room type " + dto.getRoomTypeId() + " on date " + dto.getDate());
                });

        Availability availability = Availability.builder()
                .roomType(roomType)
                .date(dto.getDate())
                .availableRooms(dto.getAvailableRooms())
                .pricePerNight(dto.getPricePerNight())
                .build();

        return toDTO(availabilityRepository.save(availability));
    }

    @Transactional
    public AvailabilityDTO update(Long id, AvailabilityDTO dto) {
        Availability availability = availabilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Availability", id));

        if (dto.getRoomTypeId() != null) {
            RoomType roomType = roomTypeRepository.findById(dto.getRoomTypeId())
                    .orElseThrow(() -> new ResourceNotFoundException("RoomType", dto.getRoomTypeId()));
            availability.setRoomType(roomType);
        }

        availability.setDate(dto.getDate());
        availability.setAvailableRooms(dto.getAvailableRooms());
        availability.setPricePerNight(dto.getPricePerNight());

        return toDTO(availabilityRepository.save(availability));
    }

    @Transactional
    public void delete(Long id) {
        if (!availabilityRepository.existsById(id)) {
            throw new ResourceNotFoundException("Availability", id);
        }
        availabilityRepository.deleteById(id);
    }

    @Transactional
    public List<AvailabilityDTO> bulkCreate(Long roomTypeId, LocalDate from, LocalDate to, int rooms, java.math.BigDecimal price) {
        RoomType roomType = roomTypeRepository.findById(roomTypeId)
                .orElseThrow(() -> new ResourceNotFoundException("RoomType", roomTypeId));

        List<Availability> records = from.datesUntil(to.plusDays(1))
                .map(date -> {
                    return availabilityRepository.findByRoomTypeIdAndDate(roomTypeId, date)
                            .map(existing -> {
                                existing.setAvailableRooms(rooms);
                                if (price != null) {
                                    existing.setPricePerNight(price);
                                }
                                return existing;
                            })
                            .orElseGet(() -> Availability.builder()
                                    .roomType(roomType)
                                    .date(date)
                                    .availableRooms(rooms)
                                    .pricePerNight(price)
                                    .build());
                })
                .toList();

        return availabilityRepository.saveAll(records).stream()
                .map(this::toDTO)
                .toList();
    }

    private AvailabilityDTO toDTO(Availability a) {
        return AvailabilityDTO.builder()
                .id(a.getId())
                .roomTypeId(a.getRoomType().getId())
                .roomTypeName(a.getRoomType().getName())
                .hotelId(a.getRoomType().getHotel().getId())
                .hotelName(a.getRoomType().getHotel().getName())
                .date(a.getDate())
                .availableRooms(a.getAvailableRooms())
                .pricePerNight(a.getPricePerNight())
                .build();
    }
}
