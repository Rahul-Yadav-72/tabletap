package com.tabletap.menu.dto;

import com.tabletap.menu.MenuCategory;

public record CategoryResponse(Long id, String name, int sortOrder, boolean active) {

    public static CategoryResponse from(MenuCategory c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getSortOrder(), c.isActive());
    }
}