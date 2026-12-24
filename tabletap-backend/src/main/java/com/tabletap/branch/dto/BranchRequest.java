package com.tabletap.branch.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BranchRequest(
        @NotBlank @Size(max = 120) String name,
        @Size(max = 255) String address,
        @Size(max = 20) String phone) {
}