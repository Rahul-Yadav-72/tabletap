package com.tabletap.restaurant.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateRestaurantRequest(
        @NotBlank @Size(max = 150) String restaurantName,

        @Pattern(regexp = "^$|^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$",
                message = "must be a valid 15-character GSTIN (or empty)")
        String gstin,

        @NotBlank @Size(max = 120) String ownerName,
        @NotBlank @Email @Size(max = 150) String ownerEmail,

        // BCrypt only uses the first 72 bytes, so we cap the length there
        @NotBlank @Size(min = 8, max = 72) String ownerPassword) {
}