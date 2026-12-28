package com.tabletap.menu.dto;

import com.tabletap.menu.MenuItem;

import java.math.BigDecimal;

public record MenuItemResponse(Long id, Long categoryId, String name, String description,
                               BigDecimal price, boolean veg, boolean available, String imageUrl) {

    public static MenuItemResponse from(MenuItem i) {
        return new MenuItemResponse(i.getId(), i.getCategoryId(), i.getName(), i.getDescription(),
                i.getPrice(), i.isVeg(), i.isAvailable(), i.getImageUrl());
    }
}