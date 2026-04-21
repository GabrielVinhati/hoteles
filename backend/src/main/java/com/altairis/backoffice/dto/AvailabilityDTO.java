package com.altairis.backoffice.dto;

import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AvailabilityDTO {

    private Long id;

    @NotNull(message = "Room type ID is required")
    private Long roomTypeId;

    private String roomTypeName;
    private Long hotelId;
    private String hotelName;

    @NotNull(message = "Date is required")
    private LocalDate date;

    @NotNull(message = "Available rooms count is required")
    private Integer availableRooms;

    private BigDecimal pricePerNight;
}
