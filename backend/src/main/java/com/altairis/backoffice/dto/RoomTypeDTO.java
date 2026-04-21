package com.altairis.backoffice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoomTypeDTO {

    private Long id;

    @NotNull(message = "Hotel ID is required")
    private Long hotelId;

    private String hotelName;

    @NotBlank(message = "Room type name is required")
    private String name;

    private String description;
    private Integer maxOccupancy;
    private BigDecimal basePricePerNight;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
