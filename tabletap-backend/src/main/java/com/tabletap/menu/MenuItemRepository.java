package com.tabletap.menu;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    List<MenuItem> findAllByRestaurantIdAndActiveTrueOrderByCategoryIdAscNameAsc(Long restaurantId);

    Optional<MenuItem> findByIdAndRestaurantIdAndActiveTrue(Long id, Long restaurantId);

    boolean existsByCategoryIdAndNameIgnoreCaseAndActiveTrue(Long categoryId, String name);

    boolean existsByCategoryIdAndNameIgnoreCaseAndActiveTrueAndIdNot(Long categoryId, String name, Long id);
}