package com.tabletap.table;

import com.tabletap.common.dto.ApiResponse;
import com.tabletap.security.AuthUser;
import com.tabletap.security.TenantService;
import com.tabletap.table.dto.CreateTableRequest;
import com.tabletap.table.dto.SetActiveRequest;
import com.tabletap.table.dto.TableResponse;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner/tables")
public class OwnerTableController {

    private final TableService tableService;
    private final TenantService tenantService;

    public OwnerTableController(TableService tableService, TenantService tenantService) {
        this.tableService = tableService;
        this.tenantService = tenantService;
    }

    @GetMapping
    public ApiResponse<List<TableResponse>> list(@AuthenticationPrincipal AuthUser user,
                                                 @RequestParam(required = false) Long branchId) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Tables", tableService.list(restaurantId, branchId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<TableResponse> create(@AuthenticationPrincipal AuthUser user,
                                             @Valid @RequestBody CreateTableRequest request) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Table created", tableService.create(restaurantId, request));
    }

    @PatchMapping("/{id}/active")
    public ApiResponse<TableResponse> setActive(@AuthenticationPrincipal AuthUser user,
                                                @PathVariable Long id,
                                                @Valid @RequestBody SetActiveRequest request) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Table updated", tableService.setActive(restaurantId, id, request.active()));
    }

    @PostMapping("/{id}/regenerate-qr")
    public ApiResponse<TableResponse> regenerateQr(@AuthenticationPrincipal AuthUser user,
                                                   @PathVariable Long id) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("QR code regenerated", tableService.regenerateQr(restaurantId, id));
    }

    @GetMapping("/{id}/qr")
    public ResponseEntity<byte[]> qr(@AuthenticationPrincipal AuthUser user,
                                     @PathVariable Long id,
                                     @RequestParam(defaultValue = "600") int size) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        byte[] png = tableService.qrPng(restaurantId, id, size);
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .cacheControl(CacheControl.noStore())
                .body(png);
    }
}