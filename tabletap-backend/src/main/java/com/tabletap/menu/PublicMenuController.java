package com.tabletap.menu;

import com.tabletap.common.dto.ApiResponse;
import com.tabletap.menu.dto.PublicMenuResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/menu")
public class PublicMenuController {

    private final MenuService menuService;

    public PublicMenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping("/{token}")
    public ApiResponse<PublicMenuResponse> menu(@PathVariable String token) {
        return ApiResponse.ok("Menu", menuService.publicMenu(token));
    }
}