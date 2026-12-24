package com.tabletap.table.dto;

public record TableResponse(Long id, Long branchId, String branchName, String tableNumber,
                            int capacity, boolean active, String qrUrl) {
}