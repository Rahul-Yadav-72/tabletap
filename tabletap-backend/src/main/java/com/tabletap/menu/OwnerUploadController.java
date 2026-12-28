package com.tabletap.menu;

import com.tabletap.common.dto.ApiResponse;
import com.tabletap.menu.dto.UploadSignatureResponse;
import com.tabletap.security.AuthUser;
import com.tabletap.security.TenantService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/owner/uploads")
public class OwnerUploadController {

    private final UploadSignatureService signatureService;
    private final TenantService tenantService;

    public OwnerUploadController(UploadSignatureService signatureService, TenantService tenantService) {
        this.signatureService = signatureService;
        this.tenantService = tenantService;
    }

    @PostMapping("/signature")
    public ApiResponse<UploadSignatureResponse> signature(@AuthenticationPrincipal AuthUser user) {
        Long restaurantId = tenantService.requireRestaurantId(user);
        return ApiResponse.ok("Upload signature", signatureService.sign(restaurantId));
    }
}