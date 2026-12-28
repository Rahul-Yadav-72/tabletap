package com.tabletap.common.config;

import com.tabletap.branch.Branch;
import com.tabletap.branch.BranchRepository;
import com.tabletap.menu.MenuCategory;
import com.tabletap.menu.MenuCategoryRepository;
import com.tabletap.menu.MenuItem;
import com.tabletap.menu.MenuItemRepository;
import com.tabletap.restaurant.Restaurant;
import com.tabletap.restaurant.RestaurantRepository;
import com.tabletap.user.Role;
import com.tabletap.user.User;
import com.tabletap.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final BranchRepository branchRepository;
    private final MenuCategoryRepository categoryRepository;
    private final MenuItemRepository itemRepository;
    private final PasswordEncoder passwordEncoder;
    private final String seedPassword;

    public DataSeeder(UserRepository userRepository,
                      RestaurantRepository restaurantRepository,
                      BranchRepository branchRepository,
                      MenuCategoryRepository categoryRepository,
                      MenuItemRepository itemRepository,
                      PasswordEncoder passwordEncoder,
                      @Value("${app.seed.password}") String seedPassword) {
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.branchRepository = branchRepository;
        this.categoryRepository = categoryRepository;
        this.itemRepository = itemRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedPassword = seedPassword;
    }

    @Override
    public void run(String... args) {
        Restaurant bistro = ensureRestaurant("Demo Bistro", "demo-bistro", "27ABCDE1234F1Z5");
        Restaurant garden = ensureRestaurant("Spice Garden", "spice-garden", null);

        ensureUser("admin@tabletap.com", "Platform Admin", Role.SUPER_ADMIN, null);
        ensureUser("owner@demo.com", "Demo Owner", Role.OWNER, bistro.getId());
        ensureUser("kitchen@demo.com", "Demo Chef", Role.KITCHEN, bistro.getId());
        ensureUser("waiter@demo.com", "Demo Waiter", Role.WAITER, bistro.getId());
        ensureUser("cashier@demo.com", "Demo Cashier", Role.CASHIER, bistro.getId());
        ensureUser("owner2@demo.com", "Spice Garden Owner", Role.OWNER, garden.getId());
        ensureUser("customer@demo.com", "Demo Customer", Role.CUSTOMER, null);

        ensureMenu(bistro.getId());
    }

    private Restaurant ensureRestaurant(String name, String slug, String gstin) {
        return restaurantRepository.findBySlug(slug).orElseGet(() -> {
            Restaurant restaurant = new Restaurant();
            restaurant.setName(name);
            restaurant.setSlug(slug);
            restaurant.setGstin(gstin);
            restaurant = restaurantRepository.save(restaurant);

            Branch branch = new Branch();
            branch.setRestaurantId(restaurant.getId());
            branch.setName("Main Branch");
            branchRepository.save(branch);
            return restaurant;
        });
    }

    private void ensureUser(String email, String name, Role role, Long restaurantId) {
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User created = new User();
            created.setEmail(email);
            created.setFullName(name);
            created.setRole(role);
            created.setPasswordHash(passwordEncoder.encode(seedPassword));
            return created;
        });
        // Users created on earlier days have no restaurant yet, so link them now
        if (user.getRestaurantId() == null && restaurantId != null) {
            user.setRestaurantId(restaurantId);
        }
        userRepository.save(user);
    }

    private void ensureMenu(Long restaurantId) {
        if (!categoryRepository.findAllByRestaurantIdOrderBySortOrderAscIdAsc(restaurantId).isEmpty()) {
            return;
        }
        MenuCategory starters = category(restaurantId, "Starters", 1);
        MenuCategory mains = category(restaurantId, "Main Course", 2);
        MenuCategory breads = category(restaurantId, "Breads", 3);
        MenuCategory desserts = category(restaurantId, "Desserts", 4);
        MenuCategory drinks = category(restaurantId, "Drinks", 5);

        item(restaurantId, starters, "Paneer Tikka", "Char-grilled cottage cheese with mint chutney", "249.00", true, true);
        item(restaurantId, starters, "Chicken Tikka", "Smoky tandoori chicken, served hot", "299.00", false, true);
        item(restaurantId, mains, "Dal Makhani", "Slow-cooked black lentils in a creamy gravy", "229.00", true, true);
        item(restaurantId, mains, "Butter Chicken", "Tender chicken in a rich tomato and butter gravy", "329.00", false, true);
        item(restaurantId, breads, "Garlic Naan", "Soft tandoor bread brushed with garlic butter", "59.00", true, true);
        item(restaurantId, desserts, "Gulab Jamun", "Two warm milk dumplings in sugar syrup", "99.00", true, false);
        item(restaurantId, drinks, "Masala Chai", "Indian spiced tea", "49.00", true, true);
        item(restaurantId, drinks, "Fresh Lime Soda", "Sweet, salted or mixed", "79.00", true, true);
    }

    private MenuCategory category(Long restaurantId, String name, int sortOrder) {
        MenuCategory category = new MenuCategory();
        category.setRestaurantId(restaurantId);
        category.setName(name);
        category.setSortOrder(sortOrder);
        return categoryRepository.save(category);
    }

    private void item(Long restaurantId, MenuCategory category, String name, String description,
                      String price, boolean veg, boolean available) {
        MenuItem item = new MenuItem();
        item.setRestaurantId(restaurantId);
        item.setCategoryId(category.getId());
        item.setName(name);
        item.setDescription(description);
        item.setPrice(new BigDecimal(price));
        item.setVeg(veg);
        item.setAvailable(available);
        itemRepository.save(item);
    }
}