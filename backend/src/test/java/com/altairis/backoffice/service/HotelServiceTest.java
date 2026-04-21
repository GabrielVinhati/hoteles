package com.altairis.backoffice.service;

import com.altairis.backoffice.dto.HotelDTO;
import com.altairis.backoffice.entity.Hotel;
import com.altairis.backoffice.entity.RoomType;
import com.altairis.backoffice.exception.ResourceNotFoundException;
import com.altairis.backoffice.repository.HotelRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HotelServiceTest {

    @Mock
    private HotelRepository hotelRepository;

    @InjectMocks
    private HotelService hotelService;

    private Hotel sampleHotel;
    private HotelDTO sampleHotelDTO;

    @BeforeEach
    void setUp() {
        List<RoomType> roomTypes = new ArrayList<>();
        roomTypes.add(RoomType.builder().id(1L).name("Standard").build());
        roomTypes.add(RoomType.builder().id(2L).name("Deluxe").build());

        sampleHotel = Hotel.builder()
                .id(1L)
                .name("Grand Hotel")
                .address("123 Main St")
                .city("Madrid")
                .country("Spain")
                .stars(4)
                .phone("+34 911 234 567")
                .email("info@grandhotel.com")
                .active(true)
                .createdAt(LocalDateTime.of(2025, 1, 15, 10, 0))
                .updatedAt(LocalDateTime.of(2025, 1, 15, 10, 0))
                .roomTypes(roomTypes)
                .build();

        sampleHotelDTO = HotelDTO.builder()
                .name("Grand Hotel")
                .address("123 Main St")
                .city("Madrid")
                .country("Spain")
                .stars(4)
                .phone("+34 911 234 567")
                .email("info@grandhotel.com")
                .active(true)
                .build();
    }

    @Test
    @DisplayName("search - returns page of hotel DTOs")
    void search_returnsPageOfHotels() {
        Pageable pageable = PageRequest.of(0, 20);
        Page<Hotel> hotelPage = new PageImpl<>(List.of(sampleHotel), pageable, 1);

        when(hotelRepository.search(
                eq("Grand"), isNull(), isNull(), isNull(), isNull(), eq(pageable)
        )).thenReturn(hotelPage);

        Page<HotelDTO> result = hotelService.search("Grand", null, null, null, null, pageable);

        assertThat(result).isNotNull();
        assertThat(result.getTotalElements()).isEqualTo(1);
        assertThat(result.getContent()).hasSize(1);

        HotelDTO dto = result.getContent().get(0);
        assertThat(dto.getId()).isEqualTo(1L);
        assertThat(dto.getName()).isEqualTo("Grand Hotel");
        assertThat(dto.getCity()).isEqualTo("Madrid");
        assertThat(dto.getCountry()).isEqualTo("Spain");
        assertThat(dto.getStars()).isEqualTo(4);
        assertThat(dto.getRoomTypeCount()).isEqualTo(2);

        verify(hotelRepository).search("Grand", null, null, null, null, pageable);
    }

    @Test
    @DisplayName("findById - existing hotel returns DTO")
    void findById_existingHotel_returnsDTO() {
        when(hotelRepository.findById(1L)).thenReturn(Optional.of(sampleHotel));

        HotelDTO result = hotelService.findById(1L);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getName()).isEqualTo("Grand Hotel");
        assertThat(result.getAddress()).isEqualTo("123 Main St");
        assertThat(result.getCity()).isEqualTo("Madrid");
        assertThat(result.getCountry()).isEqualTo("Spain");
        assertThat(result.getStars()).isEqualTo(4);
        assertThat(result.getPhone()).isEqualTo("+34 911 234 567");
        assertThat(result.getEmail()).isEqualTo("info@grandhotel.com");
        assertThat(result.getActive()).isTrue();
        assertThat(result.getRoomTypeCount()).isEqualTo(2);
        assertThat(result.getCreatedAt()).isEqualTo(LocalDateTime.of(2025, 1, 15, 10, 0));

        verify(hotelRepository).findById(1L);
    }

    @Test
    @DisplayName("findById - non-existent hotel throws ResourceNotFoundException")
    void findById_nonExistent_throwsResourceNotFoundException() {
        when(hotelRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> hotelService.findById(999L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Hotel")
                .hasMessageContaining("999");

        verify(hotelRepository).findById(999L);
    }

    @Test
    @DisplayName("create - valid DTO returns created hotel DTO")
    void create_validDTO_returnsCreatedHotel() {
        Hotel savedHotel = Hotel.builder()
                .id(10L)
                .name("Grand Hotel")
                .address("123 Main St")
                .city("Madrid")
                .country("Spain")
                .stars(4)
                .phone("+34 911 234 567")
                .email("info@grandhotel.com")
                .active(true)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .roomTypes(new ArrayList<>())
                .build();

        when(hotelRepository.save(any(Hotel.class))).thenReturn(savedHotel);

        HotelDTO result = hotelService.create(sampleHotelDTO);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(10L);
        assertThat(result.getName()).isEqualTo("Grand Hotel");
        assertThat(result.getCity()).isEqualTo("Madrid");
        assertThat(result.getCountry()).isEqualTo("Spain");
        assertThat(result.getStars()).isEqualTo(4);
        assertThat(result.getActive()).isTrue();
        assertThat(result.getRoomTypeCount()).isEqualTo(0);

        verify(hotelRepository).save(any(Hotel.class));
    }

    @Test
    @DisplayName("delete - existing hotel calls repository delete")
    void delete_existingHotel_callsRepository() {
        when(hotelRepository.existsById(1L)).thenReturn(true);
        doNothing().when(hotelRepository).deleteById(1L);

        hotelService.delete(1L);

        verify(hotelRepository).existsById(1L);
        verify(hotelRepository).deleteById(1L);
    }

    @Test
    @DisplayName("delete - non-existent hotel throws ResourceNotFoundException")
    void delete_nonExistent_throwsResourceNotFoundException() {
        when(hotelRepository.existsById(999L)).thenReturn(false);

        assertThatThrownBy(() -> hotelService.delete(999L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Hotel")
                .hasMessageContaining("999");

        verify(hotelRepository).existsById(999L);
        verify(hotelRepository, never()).deleteById(anyLong());
    }
}
