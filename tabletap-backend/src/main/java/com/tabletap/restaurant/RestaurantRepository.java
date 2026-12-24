package com.tabletap.restaurant;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {

    boolean existsBySlug(String slug);

    Optional<Restaurant> findBySlug(String slug);

    List<Restaurant> findAllByOrderByIdDesc();
}