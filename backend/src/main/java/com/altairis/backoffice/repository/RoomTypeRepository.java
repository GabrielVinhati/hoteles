package com.altairis.backoffice.repository;

import com.altairis.backoffice.entity.RoomType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoomTypeRepository extends JpaRepository<RoomType, Long> {

    Page<RoomType> findByHotelId(Long hotelId, Pageable pageable);

    List<RoomType> findByHotelId(Long hotelId);

    @Query("SELECT rt FROM RoomType rt WHERE " +
            "(:hotelId IS NULL OR rt.hotel.id = :hotelId) AND " +
            "(CAST(:name AS string) IS NULL OR LOWER(rt.name) LIKE LOWER(CONCAT('%', CAST(:name AS string), '%')))")
    Page<RoomType> search(
            @Param("hotelId") Long hotelId,
            @Param("name") String name,
            Pageable pageable);
}
