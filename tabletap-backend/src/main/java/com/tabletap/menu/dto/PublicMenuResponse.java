package com.tabletap.menu.dto;

import java.math.BigDecimal;
import java.util.List;

public record PublicMenuResponse(String restaurantName, String branchName, String tableNumber,
                                 List<Category> categories) {

    public record Category(Long id, String name, List<Item> items) {
    }

    public record Item(Long id, String name, String description, BigDecimal price,
    boolean veg, boolean available, String imageUrl) {
    }
}