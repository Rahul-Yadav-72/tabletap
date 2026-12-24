package com.tabletap.branch;

import com.tabletap.branch.dto.BranchRequest;
import com.tabletap.branch.dto.BranchResponse;
import com.tabletap.common.dto.ApiResponse;
import com.tabletap.security.AuthUser;
import com.tabletap.security.TenantService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner/branches")
public class OwnerBranchController {

    private final BranchService branchService;
    private final TenantService tenantService;

    public OwnerBranchController(BranchService branchService, TenantService tenantService) {
        this.branchService = branchService;
        this.tenantService = tenantService;
    }

    @GetMapping
    public ApiResponse<List<BranchResponse>> list(@AuthenticationPrincipal AuthUser user) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Branches", branchService.list(restaurantId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<BranchResponse> create(@AuthenticationPrincipal AuthUser user,
                                              @Valid @RequestBody BranchRequest request) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Branch created", branchService.create(restaurantId, request));
    }
}