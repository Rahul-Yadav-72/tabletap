package com.tabletap.branch.dto;

import com.tabletap.branch.Branch;

public record BranchResponse(Long id, String name, String address, String phone, boolean active) {

    public static BranchResponse from(Branch b) {
        return new BranchResponse(b.getId(), b.getName(), b.getAddress(), b.getPhone(), b.isActive());
    }
}