package com.tabletap.menu;

import com.tabletap.common.exception.ApiException;
import com.tabletap.menu.dto.CategoryRequest;
import com.tabletap.menu.dto.CategoryResponse;
import com.tabletap.menu.dto.MenuItemRequest;
import com.tabletap.menu.dto.MenuItemResponse;
import com.tabletap.menu.dto.PublicMenuResponse;
import com.tabletap.restaurant.Restaurant;
import com.tabletap.restaurant.RestaurantRepository;
import com.tabletap.table.TableService;
import com.tabletap.table.dto.PublicTableInfo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class MenuService {

    private final MenuCategoryRepository categoryRepository;
    private final MenuItemRepository itemRepository;
    private final RestaurantRepository restaurantRepository;
    private final TableService tableService;

    public MenuService(MenuCategoryRepository categoryRepository,
                       MenuItemRepository itemRepository,
                       RestaurantRepository restaurantRepository,
                       TableService tableService) {
        this.categoryRepository = categoryRepository;
        this.itemRepository = itemRepository;
        this.restaurantRepository = restaurantRepository;
        this.tableService = tableService;
    }

    // ---------------------------------------------------------------- categories

    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories(Long restaurantId) {
        return categoryRepository.findAllByRestaurantIdOrderBySortOrderAscIdAsc(restaurantId).stream()
                .map(CategoryResponse::from)
                .toList();
    }

    @Transactional
    public CategoryResponse createCategory(Long restaurantId, CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByRestaurantIdAndNameIgnoreCase(restaurantId, name)) {
            throw new ApiException(HttpStatus.CONFLICT, "A category with this name already exists");
        }
        MenuCategory category = new MenuCategory();
        category.setRestaurantId(restaurantId);
        category.setName(name);
        category.setSortOrder(request.sortOrder() == null ? 0 : request.sortOrder());
        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse updateCategory(Long restaurantId, Long id, CategoryRequest request) {
        MenuCategory category = findCategory(restaurantId, id);
        String name = request.name().trim();
        if (categoryRepository.existsByRestaurantIdAndNameIgnoreCaseAndIdNot(restaurantId, name, id)) {
            throw new ApiException(HttpStatus.CONFLICT, "A category with this name already exists");
        }
        category.setName(name);
        if (request.sortOrder() != null) {
            category.setSortOrder(request.sortOrder());
        }
        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse setCategoryActive(Long restaurantId, Long id, boolean active) {
        MenuCategory category = findCategory(restaurantId, id);
        category.setActive(active);
        return CategoryResponse.from(categoryRepository.save(category));
    }

    // --------------------------------------------------------------------- items

    @Transactional(readOnly = true)
    public List<MenuItemResponse> listItems(Long restaurantId) {
        return itemRepository.findAllByRestaurantIdAndActiveTrueOrderByCategoryIdAscNameAsc(restaurantId)
                .stream()
                .map(MenuItemResponse::from)
                .toList();
    }

    @Transactional
    public MenuItemResponse createItem(Long restaurantId, MenuItemRequest request) {
        // The category must belong to THIS restaurant, otherwise it "does not exist" for the caller
        MenuCategory category = findCategory(restaurantId, request.categoryId());
        String name = request.name().trim();
        if (itemRepository.existsByCategoryIdAndNameIgnoreCaseAndActiveTrue(category.getId(), name)) {
            throw new ApiException(HttpStatus.CONFLICT, "This item already exists in the category");
        }
        MenuItem item = new MenuItem();
        item.setRestaurantId(restaurantId);
        apply(item, category, name, request);
        return MenuItemResponse.from(itemRepository.save(item));
    }

    @Transactional
    public MenuItemResponse updateItem(Long restaurantId, Long id, MenuItemRequest request) {
        MenuItem item = findItem(restaurantId, id);
        MenuCategory category = findCategory(restaurantId, request.categoryId());
        String name = request.name().trim();
        if (itemRepository.existsByCategoryIdAndNameIgnoreCaseAndActiveTrueAndIdNot(category.getId(), name, id)) {
            throw new ApiException(HttpStatus.CONFLICT, "This item already exists in the category");
        }
        apply(item, category, name, request);
        return MenuItemResponse.from(itemRepository.save(item));
    }

    @Transactional
    public MenuItemResponse setAvailable(Long restaurantId, Long id, boolean available) {
        MenuItem item = findItem(restaurantId, id);
        item.setAvailable(available);
        return MenuItemResponse.from(itemRepository.save(item));
    }

    /** Soft delete: old orders will keep pointing at this row. */
    @Transactional
    public void archiveItem(Long restaurantId, Long id) {
        MenuItem item = findItem(restaurantId, id);
        item.setActive(false);
        itemRepository.save(item);
    }

    // -------------------------------------------------------------------- public

    @Transactional(readOnly = true)
    public PublicMenuResponse publicMenu(String token) {
        // Re-uses the Day 4 validation: token must exist and table, branch and restaurant must be active
        PublicTableInfo info = tableService.resolvePublic(token);
        Restaurant restaurant = restaurantRepository.findBySlug(info.restaurantSlug())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Menu not found"));
        Long restaurantId = restaurant.getId();

        Map<Long, List<PublicMenuResponse.Item>> itemsByCategory = itemRepository
                .findAllByRestaurantIdAndActiveTrueOrderByCategoryIdAscNameAsc(restaurantId).stream()
                .collect(Collectors.groupingBy(MenuItem::getCategoryId,
                        Collectors.mapping(i -> new PublicMenuResponse.Item(i.getId(), i.getName(),
                                i.getDescription(), i.getPrice(), i.isVeg(), i.isAvailable(),
                                i.getImageUrl()), Collectors.toList())));

        List<PublicMenuResponse.Category> categories = categoryRepository
                .findAllByRestaurantIdOrderBySortOrderAscIdAsc(restaurantId).stream()
                .filter(MenuCategory::isActive)
                .map(c -> new PublicMenuResponse.Category(c.getId(), c.getName(),
                        itemsByCategory.getOrDefault(c.getId(), List.of())))
                .filter(c -> !c.items().isEmpty())
                .toList();

        return new PublicMenuResponse(info.restaurantName(), info.branchName(),
                info.tableNumber(), categories);
    }

    // ------------------------------------------------------------------- helpers

    private MenuCategory findCategory(Long restaurantId, Long id) {
        return categoryRepository.findByIdAndRestaurantId(id, restaurantId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found"));
    }

    private MenuItem findItem(Long restaurantId, Long id) {
        return itemRepository.findByIdAndRestaurantIdAndActiveTrue(id, restaurantId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not found"));
    }

    private void apply(MenuItem item, MenuCategory category, String name, MenuItemRequest request) {
        item.setCategoryId(category.getId());
        item.setName(name);
        item.setDescription(blankToNull(request.description()));
        item.setPrice(request.price().setScale(2, RoundingMode.HALF_UP));
        item.setVeg(request.veg());
        item.setImageUrl(blankToNull(request.imageUrl()));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}