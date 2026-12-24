package com.tabletap.restaurant.dto;

import com.tabletap.restaurant.Restaurant;

import java.time.Instant;

public record RestaurantResponse(Long id, String name, String slug, String gstin,
                                 boolean active, Instant createdAt) {

    public static RestaurantResponse from(Restaurant r) {
        return new RestaurantResponse(r.getId(), r.getName(), r.getSlug(), r.getGstin(),
                r.isActive(), r.getCreatedAt());
    }
}