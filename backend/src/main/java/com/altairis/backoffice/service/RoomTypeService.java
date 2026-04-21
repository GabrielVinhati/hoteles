package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.RoomTypeDTO;
import com.altairis.backoffice.entity.Hotel;
import com.altairis.backoffice.entity.RoomType;
import com.altairis.backoffice.exception.ResourceNotFoundException;
import com.altairis.backoffice.repository.HotelRepository;
import com.altairis.backoffice.repository.RoomTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RoomTypeService {

    private final RoomTypeRepository roomTypeRepository;
    private final HotelRepository hotelRepository;

    @Transactional(readOnly = true)
    public Page<RoomTypeDTO> search(Long hotelId, String name, Pageable pageable) {
        return roomTypeRepository.search(hotelId, name, pageable)
                .map(this::toDTO);
    }

    @Transactional(readOnly = true)
    public RoomTypeDTO findById(Long id) {
        return toDTO(roomTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("RoomType", id)));
    }

    @Transactional
    public RoomTypeDTO create(RoomTypeDTO dto) {
        Hotel hotel = hotelRepository.findById(dto.getHotelId())
                .orElseThrow(() -> new ResourceNotFoundException("Hotel", dto.getHotelId()));

        RoomType roomType = RoomType.builder()
                .hotel(hotel)
                .name(dto.getName())
                .description(dto.getDescription())
                .maxOccupancy(dto.getMaxOccupancy())
                .basePricePerNight(dto.getBasePricePerNight())
                .build();

        return toDTO(roomTypeRepository.save(roomType));
    }

    @Transactional
    public RoomTypeDTO update(Long id, RoomTypeDTO dto) {
        RoomType roomType = roomTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("RoomType", id));

        if (dto.getHotelId() != null && !dto.getHotelId().equals(roomType.getHotel().getId())) {
            Hotel hotel = hotelRepository.findById(dto.getHotelId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hotel", dto.getHotelId()));
            roomType.setHotel(hotel);
        }

        roomType.setName(dto.getName());
        roomType.setDescription(dto.getDescription());
        roomType.setMaxOccupancy(dto.getMaxOccupancy());
        roomType.setBasePricePerNight(dto.getBasePricePerNight());

        return toDTO(roomTypeRepository.save(roomType));
    }

    @Transactional
    public void delete(Long id) {
        if (!roomTypeRepository.existsById(id)) {
            throw new ResourceNotFoundException("RoomType", id);
        }
        roomTypeRepository.deleteById(id);
    }

    private RoomTypeDTO toDTO(RoomType roomType) {
        return RoomTypeDTO.builder()
                .id(roomType.getId())
                .hotelId(roomType.getHotel().getId())
                .hotelName(roomType.getHotel().getName())
                .name(roomType.getName())
                .description(roomType.getDescription())
                .maxOccupancy(roomType.getMaxOccupancy())
                .basePricePerNight(roomType.getBasePricePerNight())
                .createdAt(roomType.getCreatedAt())
                .updatedAt(roomType.getUpdatedAt())
                .build();
    }
}
