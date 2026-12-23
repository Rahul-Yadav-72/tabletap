package com.tabletap.common.config;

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
    private final PasswordEncoder passwordEncoder;
    private final String seedPassword;

    public DataSeeder(UserRepository userRepository,
                      PasswordEncoder passwordEncoder,
                      @Value("${app.seed.password}") String seedPassword) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedPassword = seedPassword;
    }

    @Override
    public void run(String... args) {
        createIfMissing("admin@tabletap.com", "Platform Admin", Role.SUPER_ADMIN);
        createIfMissing("owner@demo.com", "Demo Owner", Role.OWNER);
        createIfMissing("kitchen@demo.com", "Demo Chef", Role.KITCHEN);
        createIfMissing("waiter@demo.com", "Demo Waiter", Role.WAITER);
        createIfMissing("cashier@demo.com", "Demo Cashier", Role.CASHIER);
        createIfMissing("customer@demo.com", "Demo Customer", Role.CUSTOMER);
    }

    private void createIfMissing(String email, String name, Role role) {
        if (userRepository.existsByEmail(email)) {
            return;
        }
        User user = new User();
        user.setEmail(email);
        user.setFullName(name);
        user.setRole(role);
        user.setPasswordHash(passwordEncoder.encode(seedPassword));
        userRepository.save(user);
    }
}