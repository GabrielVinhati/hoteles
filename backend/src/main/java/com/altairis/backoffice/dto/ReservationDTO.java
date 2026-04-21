package com.altairis.backoffice.dto;

import com.altairis.backoffice.entity.Reservation;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReservationDTO {

    private Long id;

    @NotNull(message = "Hotel ID is required")
    private Long hotelId;

    private String hotelName;

    @NotNull(message = "Room type ID is required")
    private Long roomTypeId;

    private String roomTypeName;

    @NotBlank(message = "Guest name is required")
    private String guestName;

    private String guestEmail;

    @NotNull(message = "Check-in date is required")
    private LocalDate checkIn;

    @NotNull(message = "Check-out date is required")
    private LocalDate checkOut;

    private Integer numberOfRooms;
    private BigDecimal totalPrice;
    private Reservation.Status status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
