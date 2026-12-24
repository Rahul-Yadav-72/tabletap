package com.tabletap.table;

import com.tabletap.common.dto.ApiResponse;
import com.tabletap.table.dto.PublicTableInfo;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/tables")
public class PublicTableController {

    private final TableService tableService;

    public PublicTableController(TableService tableService) {
        this.tableService = tableService;
    }

    @GetMapping("/{token}")
    public ApiResponse<PublicTableInfo> resolve(@PathVariable String token) {
        return ApiResponse.ok("Table found", tableService.resolvePublic(token));
    }
}