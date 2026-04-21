package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.HotelDTO;
import com.altairis.backoffice.entity.Hotel;
import com.altairis.backoffice.exception.ResourceNotFoundException;
import com.altairis.backoffice.repository.HotelRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class HotelService {

    private final HotelRepository hotelRepository;

    @Transactional(readOnly = true)
    public Page<HotelDTO> search(String name, String city, String country, Integer stars, Boolean active, Pageable pageable) {
        return hotelRepository.search(name, city, country, stars, active, pageable)
                .map(this::toDTO);
    }

    @Transactional(readOnly = true)
    public HotelDTO findById(Long id) {
        return toDTO(hotelRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hotel", id)));
    }

    @Transactional
    public HotelDTO create(HotelDTO dto) {
        Hotel hotel = toEntity(dto);
        return toDTO(hotelRepository.save(hotel));
    }

    @Transactional
    public HotelDTO update(Long id, HotelDTO dto) {
        Hotel hotel = hotelRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hotel", id));

        hotel.setName(dto.getName());
        hotel.setAddress(dto.getAddress());
        hotel.setCity(dto.getCity());
        hotel.setCountry(dto.getCountry());
        hotel.setStars(dto.getStars());
        hotel.setPhone(dto.getPhone());
        hotel.setEmail(dto.getEmail());
        if (dto.getActive() != null) {
            hotel.setActive(dto.getActive());
        }

        return toDTO(hotelRepository.save(hotel));
    }

    @Transactional
    public void delete(Long id) {
        if (!hotelRepository.existsById(id)) {
            throw new ResourceNotFoundException("Hotel", id);
        }
        hotelRepository.deleteById(id);
    }

    private HotelDTO toDTO(Hotel hotel) {
        return HotelDTO.builder()
                .id(hotel.getId())
                .name(hotel.getName())
                .address(hotel.getAddress())
                .city(hotel.getCity())
                .country(hotel.getCountry())
                .stars(hotel.getStars())
                .phone(hotel.getPhone())
                .email(hotel.getEmail())
                .active(hotel.getActive())
                .createdAt(hotel.getCreatedAt())
                .updatedAt(hotel.getUpdatedAt())
                .roomTypeCount(hotel.getRoomTypes() != null ? hotel.getRoomTypes().size() : 0)
                .build();
    }

    private Hotel toEntity(HotelDTO dto) {
        return Hotel.builder()
                .name(dto.getName())
                .address(dto.getAddress())
                .city(dto.getCity())
                .country(dto.getCountry())
                .stars(dto.getStars())
                .phone(dto.getPhone())
                .email(dto.getEmail())
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();
    }
}
