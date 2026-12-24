package com.tabletap.restaurant;

import com.tabletap.common.dto.ApiResponse;
import com.tabletap.restaurant.dto.CreateRestaurantRequest;
import com.tabletap.restaurant.dto.RestaurantResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/restaurants")
public class AdminRestaurantController {

    private final RestaurantService restaurantService;

    public AdminRestaurantController(RestaurantService restaurantService) {
        this.restaurantService = restaurantService;
    }

    @GetMapping
    public ApiResponse<List<RestaurantResponse>> list() {
        return ApiResponse.ok("Restaurants", restaurantService.list());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<RestaurantResponse> create(@Valid @RequestBody CreateRestaurantRequest request) {
        return ApiResponse.ok("Restaurant created", restaurantService.create(request));
    }
}