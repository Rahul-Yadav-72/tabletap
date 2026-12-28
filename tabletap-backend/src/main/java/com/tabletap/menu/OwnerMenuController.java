package com.tabletap.menu;

import com.tabletap.common.dto.ApiResponse;
import com.tabletap.menu.dto.AvailabilityRequest;
import com.tabletap.menu.dto.CategoryRequest;
import com.tabletap.menu.dto.CategoryResponse;
import com.tabletap.menu.dto.MenuItemRequest;
import com.tabletap.menu.dto.MenuItemResponse;
import com.tabletap.security.AuthUser;
import com.tabletap.security.TenantService;
import com.tabletap.table.dto.SetActiveRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner/menu")
public class OwnerMenuController {

    private final MenuService menuService;
    private final TenantService tenantService;

    public OwnerMenuController(MenuService menuService, TenantService tenantService) {
        this.menuService = menuService;
        this.tenantService = tenantService;
    }

    // ---- categories

    @GetMapping("/categories")
    public ApiResponse<List<CategoryResponse>> listCategories(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok("Categories", menuService.listCategories(tenantService.requireRestaurantId(user)));
    }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CategoryResponse> createCategory(@AuthenticationPrincipal AuthUser user,
                                                        @Valid @RequestBody CategoryRequest request) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Category created", menuService.createCategory(restaurantId, request));
    }

    @PutMapping("/categories/{id}")
    public ApiResponse<CategoryResponse> updateCategory(@AuthenticationPrincipal AuthUser user,
                                                        @PathVariable Long id,
                                                        @Valid @RequestBody CategoryRequest request) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Category updated", menuService.updateCategory(restaurantId, id, request));
    }

    @PatchMapping("/categories/{id}/active")
    public ApiResponse<CategoryResponse> setCategoryActive(@AuthenticationPrincipal AuthUser user,
                                                           @PathVariable Long id,
                                                           @Valid @RequestBody SetActiveRequest request) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Category updated", menuService.setCategoryActive(restaurantId, id, request.active()));
    }

    // ---- items

    @GetMapping("/items")
    public ApiResponse<List<MenuItemResponse>> listItems(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok("Menu items", menuService.listItems(tenantService.requireRestaurantId(user)));
    }

    @PostMapping("/items")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<MenuItemResponse> createItem(@AuthenticationPrincipal AuthUser user,
                                                    @Valid @RequestBody MenuItemRequest request) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Item created", menuService.createItem(restaurantId, request));
    }

    @PutMapping("/items/{id}")
    public ApiResponse<MenuItemResponse> updateItem(@AuthenticationPrincipal AuthUser user,
                                                    @PathVariable Long id,
                                                    @Valid @RequestBody MenuItemRequest request) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Item updated", menuService.updateItem(restaurantId, id, request));
    }

    @PatchMapping("/items/{id}/available")
    public ApiResponse<MenuItemResponse> setAvailable(@AuthenticationPrincipal AuthUser user,
                                                      @PathVariable Long id,
                                                      @Valid @RequestBody AvailabilityRequest request) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Item updated", menuService.setAvailable(restaurantId, id, request.available()));
    }

    @DeleteMapping("/items/{id}")
    public ApiResponse<Void> archiveItem(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        menuService.archiveItem(restaurantId, id);
        return ApiResponse.ok("Item archived", null);
    }
}