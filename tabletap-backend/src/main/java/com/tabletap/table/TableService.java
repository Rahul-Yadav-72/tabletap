package com.tabletap.table;

import com.tabletap.branch.Branch;
import com.tabletap.branch.BranchRepository;
import com.tabletap.common.exception.ApiException;
import com.tabletap.restaurant.Restaurant;
import com.tabletap.restaurant.RestaurantRepository;
import com.tabletap.table.dto.CreateTableRequest;
import com.tabletap.table.dto.PublicTableInfo;
import com.tabletap.table.dto.TableResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class TableService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final RestaurantTableRepository tableRepository;
    private final BranchRepository branchRepository;
    private final RestaurantRepository restaurantRepository;
    private final QrCodeService qrCodeService;
    private final String frontendUrl;

    public TableService(RestaurantTableRepository tableRepository,
                        BranchRepository branchRepository,
                        RestaurantRepository restaurantRepository,
                        QrCodeService qrCodeService,
                        @Value("${app.frontend-url}") String frontendUrl) {
        this.tableRepository = tableRepository;
        this.branchRepository = branchRepository;
        this.restaurantRepository = restaurantRepository;
        this.qrCodeService = qrCodeService;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    @Transactional(readOnly = true)
    public List<TableResponse> list(Long restaurantId, Long branchId) {
        Map<Long, String> branchNames = branchRepository
                .findAllByRestaurantIdOrderByIdAsc(restaurantId).stream()
                .collect(Collectors.toMap(Branch::getId, Branch::getName));

        List<RestaurantTable> tables = branchId == null
                ? tableRepository.findAllByRestaurantIdOrderByBranchIdAscIdAsc(restaurantId)
                : tableRepository.findAllByRestaurantIdAndBranchIdOrderByIdAsc(restaurantId, branchId);

        return tables.stream()
                .map(t -> toResponse(t, branchNames.getOrDefault(t.getBranchId(), "")))
                .toList();
    }

    @Transactional
    public TableResponse create(Long restaurantId, CreateTableRequest request) {
        // The branch must belong to THIS restaurant, otherwise it "does not exist" for the caller
        Branch branch = branchRepository.findByIdAndRestaurantId(request.branchId(), restaurantId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Branch not found"));

        String number = request.tableNumber().trim();
        if (tableRepository.existsByBranchIdAndTableNumberIgnoreCase(branch.getId(), number)) {
            throw new ApiException(HttpStatus.CONFLICT, "This table number already exists in the branch");
        }

        RestaurantTable table = new RestaurantTable();
        table.setRestaurantId(restaurantId);
        table.setBranchId(branch.getId());
        table.setTableNumber(number);
        table.setCapacity(request.capacity() == null ? 4 : request.capacity());
        table.setQrToken(newToken());
        return toResponse(tableRepository.save(table), branch.getName());
    }

    @Transactional
    public TableResponse setActive(Long restaurantId, Long tableId, boolean active) {
        RestaurantTable table = findOwned(restaurantId, tableId);
        table.setActive(active);
        return toResponse(tableRepository.save(table), branchName(table));
    }

    /** Invalidates the printed QR code by giving the table a brand new token. */
    @Transactional
    public TableResponse regenerateQr(Long restaurantId, Long tableId) {
        RestaurantTable table = findOwned(restaurantId, tableId);
        table.setQrToken(newToken());
        return toResponse(tableRepository.save(table), branchName(table));
    }

    @Transactional(readOnly = true)
    public byte[] qrPng(Long restaurantId, Long tableId, int size) {
        RestaurantTable table = findOwned(restaurantId, tableId);
        int safeSize = Math.min(Math.max(size, 200), 1200);
        return qrCodeService.generatePng(qrUrl(table), safeSize);
    }

    /** Public lookup used when a customer scans the QR code. */
    @Transactional(readOnly = true)
    public PublicTableInfo resolvePublic(String token) {
        ApiException invalid = new ApiException(HttpStatus.NOT_FOUND,
                "This QR code is not valid or is no longer active");

        RestaurantTable table = tableRepository.findByQrToken(token)
                .filter(RestaurantTable::isActive)
                .orElseThrow(() -> invalid);
        Restaurant restaurant = restaurantRepository.findById(table.getRestaurantId())
                .filter(Restaurant::isActive)
                .orElseThrow(() -> invalid);
        Branch branch = branchRepository.findById(table.getBranchId())
                .filter(Branch::isActive)
                .orElseThrow(() -> invalid);

        return new PublicTableInfo(restaurant.getName(), restaurant.getSlug(),
                branch.getName(), table.getTableNumber());
    }

    private RestaurantTable findOwned(Long restaurantId, Long tableId) {
        return tableRepository.findByIdAndRestaurantId(tableId, restaurantId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Table not found"));
    }

    private String branchName(RestaurantTable table) {
        return branchRepository.findById(table.getBranchId()).map(Branch::getName).orElse("");
    }

    private String qrUrl(RestaurantTable table) {
        return frontendUrl + "/t/" + table.getQrToken();
    }

    private TableResponse toResponse(RestaurantTable t, String branchName) {
        return new TableResponse(t.getId(), t.getBranchId(), branchName, t.getTableNumber(),
                t.getCapacity(), t.isActive(), qrUrl(t));
    }

    private static String newToken() {
        byte[] bytes = new byte[12];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}