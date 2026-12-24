package com.tabletap.table;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RestaurantTableRepository extends JpaRepository<RestaurantTable, Long> {

    List<RestaurantTable> findAllByRestaurantIdOrderByBranchIdAscIdAsc(Long restaurantId);

    List<RestaurantTable> findAllByRestaurantIdAndBranchIdOrderByIdAsc(Long restaurantId, Long branchId);

    Optional<RestaurantTable> findByIdAndRestaurantId(Long id, Long restaurantId);

    Optional<RestaurantTable> findByQrToken(String qrToken);

    boolean existsByBranchIdAndTableNumberIgnoreCase(Long branchId, String tableNumber);
}