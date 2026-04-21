package com.altairis.backoffice.controller;

import com.altairis.backoffice.dto.HotelDTO;
import com.altairis.backoffice.exception.GlobalExceptionHandler;
import com.altairis.backoffice.exception.ResourceNotFoundException;
import com.altairis.backoffice.service.HotelService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableHandlerMethodArgumentResolver;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class HotelControllerTest {

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @Mock
    private HotelService hotelService;

    @InjectMocks
    private HotelController hotelController;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());
        objectMapper.registerModule(new org.springframework.data.web.config.SpringDataJacksonConfiguration.PageModule());
        objectMapper.configure(com.fasterxml.jackson.databind.SerializationFeature.WRITE_DATES_AS_TIMESTAMPS, false);
        var converter = new org.springframework.http.converter.json.MappingJackson2HttpMessageConverter(objectMapper);
        mockMvc = MockMvcBuilders.standaloneSetup(hotelController)
                .setCustomArgumentResolvers(new PageableHandlerMethodArgumentResolver())
                .setControllerAdvice(new GlobalExceptionHandler())
                .setMessageConverters(converter)
                .build();
    }

    private HotelDTO createSampleHotelDTO() {
        return HotelDTO.builder()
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
                .roomTypeCount(3)
                .build();
    }

    @Test
    @DisplayName("GET /api/hotels - returns 200 with page of hotels")
    void listHotels_returnsOk() throws Exception {
        HotelDTO hotel = createSampleHotelDTO();
        PageImpl<HotelDTO> page = new PageImpl<>(List.of(hotel));

        when(hotelService.search(any(), any(), any(), any(), any(), any(Pageable.class)))
                .thenReturn(page);

        mockMvc.perform(get("/api/hotels"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content[0].id").value(1))
                .andExpect(jsonPath("$.content[0].name").value("Grand Hotel"))
                .andExpect(jsonPath("$.content[0].city").value("Madrid"))
                .andExpect(jsonPath("$.content[0].stars").value(4))
                .andExpect(jsonPath("$.content[0].roomTypeCount").value(3));
    }

    @Test
    @DisplayName("GET /api/hotels/1 - existing hotel returns 200")
    void getHotelById_found_returnsOk() throws Exception {
        HotelDTO hotel = createSampleHotelDTO();
        when(hotelService.findById(1L)).thenReturn(hotel);

        mockMvc.perform(get("/api/hotels/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Grand Hotel"))
                .andExpect(jsonPath("$.active").value(true));
    }

    @Test
    @DisplayName("GET /api/hotels/999 - non-existent hotel returns 404")
    void getHotelById_notFound_returns404() throws Exception {
        when(hotelService.findById(999L))
                .thenThrow(new ResourceNotFoundException("Hotel", 999L));

        mockMvc.perform(get("/api/hotels/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Hotel not found with id: 999"));
    }

    @Test
    @DisplayName("POST /api/hotels - valid body returns 201")
    void createHotel_validBody_returns201() throws Exception {
        HotelDTO inputDTO = HotelDTO.builder()
                .name("New Hotel")
                .city("Barcelona")
                .country("Spain")
                .stars(3)
                .build();

        HotelDTO savedDTO = HotelDTO.builder()
                .id(5L)
                .name("New Hotel")
                .city("Barcelona")
                .country("Spain")
                .stars(3)
                .active(true)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .roomTypeCount(0)
                .build();

        when(hotelService.create(any(HotelDTO.class))).thenReturn(savedDTO);

        mockMvc.perform(post("/api/hotels")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(inputDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(5))
                .andExpect(jsonPath("$.name").value("New Hotel"));
    }

    @Test
    @DisplayName("DELETE /api/hotels/1 - returns 204")
    void deleteHotel_returns204() throws Exception {
        doNothing().when(hotelService).delete(1L);

        mockMvc.perform(delete("/api/hotels/1"))
                .andExpect(status().isNoContent());

        verify(hotelService).delete(1L);
    }
}
