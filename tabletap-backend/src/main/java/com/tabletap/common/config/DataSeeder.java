package com.tabletap.common.config;

import com.tabletap.branch.Branch;
import com.tabletap.branch.BranchRepository;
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

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final BranchRepository branchRepository;
    private final PasswordEncoder passwordEncoder;
    private final String seedPassword;

    public DataSeeder(UserRepository userRepository,
                      RestaurantRepository restaurantRepository,
                      BranchRepository branchRepository,
                      PasswordEncoder passwordEncoder,
                      @Value("${app.seed.password}") String seedPassword) {
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.branchRepository = branchRepository;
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
}