package com.altairis.backoffice.dto;

import lombok.*;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardDTO {

    private long totalHotels;
    private long totalRoomTypes;
    private long totalReservations;
    private Map<String, Long> reservationsByStatus;
    private List<ReservationDTO> recentReservations;
    private double occupancyRate;
}
