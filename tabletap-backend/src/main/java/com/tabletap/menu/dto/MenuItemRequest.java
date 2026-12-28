package com.tabletap.menu.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record MenuItemRequest(
        @NotNull Long categoryId,
        @NotBlank @Size(max = 120) String name,
        @Size(max = 500) String description,

        @NotNull @DecimalMin("0.00") @DecimalMax("99999.99")
        @Digits(integer = 5, fraction = 2) BigDecimal price,

        @NotNull Boolean veg,

        @Size(max = 500)
        @Pattern(regexp = "^$|^https://\\S+$", message = "must be an https URL")
        String imageUrl) {
}