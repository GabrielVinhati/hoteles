package com.altairis.backoffice.repository;

import com.altairis.backoffice.entity.Hotel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface HotelRepository extends JpaRepository<Hotel, Long> {

    @Query("SELECT h FROM Hotel h WHERE " +
            "(CAST(:name AS string) IS NULL OR LOWER(h.name) LIKE LOWER(CONCAT('%', CAST(:name AS string), '%'))) AND " +
            "(CAST(:city AS string) IS NULL OR LOWER(h.city) LIKE LOWER(CONCAT('%', CAST(:city AS string), '%'))) AND " +
            "(CAST(:country AS string) IS NULL OR LOWER(h.country) LIKE LOWER(CONCAT('%', CAST(:country AS string), '%'))) AND " +
            "(:stars IS NULL OR h.stars = :stars) AND " +
            "(:active IS NULL OR h.active = :active)")
    Page<Hotel> search(
            @Param("name") String name,
            @Param("city") String city,
            @Param("country") String country,
            @Param("stars") Integer stars,
            @Param("active") Boolean active,
            Pageable pageable);

    long countByActiveTrue();
}
