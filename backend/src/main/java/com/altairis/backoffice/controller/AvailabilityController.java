package com.altairis.backoffice.controller;

import com.altairis.backoffice.dto.AvailabilityDTO;
import com.altairis.backoffice.service.AvailabilityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/availability")
@RequiredArgsConstructor
public class AvailabilityController {

    private final AvailabilityService availabilityService;

    @GetMapping
    public ResponseEntity<Page<AvailabilityDTO>> list(
            @RequestParam(required = false) Long roomTypeId,
            @RequestParam(required = false) Long hotelId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo,
            @PageableDefault(size = 50, sort = "date", direction = Sort.Direction.ASC) Pageable pageable) {
        return ResponseEntity.ok(availabilityService.search(roomTypeId, hotelId, dateFrom, dateTo, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AvailabilityDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(availabilityService.findById(id));
    }

    @PostMapping
    public ResponseEntity<AvailabilityDTO> create(@Valid @RequestBody AvailabilityDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(availabilityService.create(dto));
    }

    @PostMapping("/bulk")
    public ResponseEntity<List<AvailabilityDTO>> bulkCreate(
            @RequestParam Long roomTypeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam int rooms,
            @RequestParam(required = false) BigDecimal price) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(availabilityService.bulkCreate(roomTypeId, from, to, rooms, price));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AvailabilityDTO> update(@PathVariable Long id, @Valid @RequestBody AvailabilityDTO dto) {
        return ResponseEntity.ok(availabilityService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        availabilityService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
