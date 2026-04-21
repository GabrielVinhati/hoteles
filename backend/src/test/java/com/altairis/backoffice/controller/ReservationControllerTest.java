package com.altairis.backoffice.controller;

import com.altairis.backoffice.dto.ReservationDTO;
import com.altairis.backoffice.entity.Reservation;
import com.altairis.backoffice.exception.GlobalExceptionHandler;
import com.altairis.backoffice.service.ReservationService;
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

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class ReservationControllerTest {

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @Mock
    private ReservationService reservationService;

    @InjectMocks
    private ReservationController reservationController;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());
        objectMapper.registerModule(new org.springframework.data.web.config.SpringDataJacksonConfiguration.PageModule());
        objectMapper.configure(com.fasterxml.jackson.databind.SerializationFeature.WRITE_DATES_AS_TIMESTAMPS, false);
        var converter = new org.springframework.http.converter.json.MappingJackson2HttpMessageConverter(objectMapper);
        mockMvc = MockMvcBuilders.standaloneSetup(reservationController)
                .setCustomArgumentResolvers(new PageableHandlerMethodArgumentResolver())
                .setControllerAdvice(new GlobalExceptionHandler())
                .setMessageConverters(converter)
                .build();
    }

    private ReservationDTO createSampleDTO() {
        return ReservationDTO.builder()
                .id(1L)
                .hotelId(1L)
                .hotelName("Grand Hotel")
                .roomTypeId(1L)
                .roomTypeName("Standard Double")
                .guestName("Maria Garcia")
                .guestEmail("maria@example.com")
                .checkIn(LocalDate.of(2025, 10, 15))
                .checkOut(LocalDate.of(2025, 10, 20))
                .numberOfRooms(1)
                .totalPrice(BigDecimal.valueOf(1250))
                .status(Reservation.Status.CONFIRMED)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }

    @Test
    @DisplayName("GET /api/reservations - returns 200 with page")
    void listReservations_returnsOk() throws Exception {
        PageImpl<ReservationDTO> page = new PageImpl<>(List.of(createSampleDTO()));

        when(reservationService.search(any(), any(), any(), any(), any(Pageable.class)))
                .thenReturn(page);

        mockMvc.perform(get("/api/reservations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content[0].guestName").value("Maria Garcia"))
                .andExpect(jsonPath("$.content[0].status").value("CONFIRMED"));
    }

    @Test
    @DisplayName("GET /api/reservations?status=CONFIRMED - filters by status")
    void listReservations_withStatusFilter_returnsOk() throws Exception {
        PageImpl<ReservationDTO> page = new PageImpl<>(List.of(createSampleDTO()));

        when(reservationService.search(eq(Reservation.Status.CONFIRMED), any(), any(), any(), any(Pageable.class)))
                .thenReturn(page);

        mockMvc.perform(get("/api/reservations").param("status", "CONFIRMED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].status").value("CONFIRMED"));
    }

    @Test
    @DisplayName("POST /api/reservations - valid body returns 201")
    void createReservation_validBody_returns201() throws Exception {
        ReservationDTO inputDTO = ReservationDTO.builder()
                .hotelId(1L)
                .roomTypeId(1L)
                .guestName("John Smith")
                .checkIn(LocalDate.of(2025, 11, 1))
                .checkOut(LocalDate.of(2025, 11, 5))
                .build();

        ReservationDTO savedDTO = ReservationDTO.builder()
                .id(10L)
                .hotelId(1L)
                .hotelName("Grand Hotel")
                .roomTypeId(1L)
                .roomTypeName("Standard Double")
                .guestName("John Smith")
                .checkIn(LocalDate.of(2025, 11, 1))
                .checkOut(LocalDate.of(2025, 11, 5))
                .numberOfRooms(1)
                .status(Reservation.Status.PENDING)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        when(reservationService.create(any(ReservationDTO.class))).thenReturn(savedDTO);

        mockMvc.perform(post("/api/reservations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(inputDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(10))
                .andExpect(jsonPath("$.guestName").value("John Smith"))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    @DisplayName("DELETE /api/reservations/1 - returns 204")
    void deleteReservation_returns204() throws Exception {
        doNothing().when(reservationService).delete(1L);

        mockMvc.perform(delete("/api/reservations/1"))
                .andExpect(status().isNoContent());

        verify(reservationService).delete(1L);
    }
}
