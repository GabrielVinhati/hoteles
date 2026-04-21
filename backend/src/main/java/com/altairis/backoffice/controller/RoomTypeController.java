package com.altairis.backoffice.controller;

import com.altairis.backoffice.dto.RoomTypeDTO;
import com.altairis.backoffice.service.RoomTypeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/room-types")
@RequiredArgsConstructor
public class RoomTypeController {

    private final RoomTypeService roomTypeService;

    @GetMapping
    public ResponseEntity<Page<RoomTypeDTO>> list(
            @RequestParam(required = false) Long hotelId,
            @RequestParam(required = false) String name,
            @PageableDefault(size = 20, sort = "name", direction = Sort.Direction.ASC) Pageable pageable) {
        return ResponseEntity.ok(roomTypeService.search(hotelId, name, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RoomTypeDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(roomTypeService.findById(id));
    }

    @PostMapping
    public ResponseEntity<RoomTypeDTO> create(@Valid @RequestBody RoomTypeDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(roomTypeService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RoomTypeDTO> update(@PathVariable Long id, @Valid @RequestBody RoomTypeDTO dto) {
        return ResponseEntity.ok(roomTypeService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        roomTypeService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
