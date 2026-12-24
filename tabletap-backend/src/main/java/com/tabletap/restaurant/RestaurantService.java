package com.tabletap.restaurant;

import com.tabletap.branch.Branch;
import com.tabletap.branch.BranchRepository;
import com.tabletap.common.exception.ApiException;
import com.tabletap.restaurant.dto.CreateRestaurantRequest;
import com.tabletap.restaurant.dto.RestaurantResponse;
import com.tabletap.user.Role;
import com.tabletap.user.User;
import com.tabletap.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final BranchRepository branchRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public RestaurantService(RestaurantRepository restaurantRepository,
                             BranchRepository branchRepository,
                             UserRepository userRepository,
                             PasswordEncoder passwordEncoder) {
        this.restaurantRepository = restaurantRepository;
        this.branchRepository = branchRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<RestaurantResponse> list() {
        return restaurantRepository.findAllByOrderByIdDesc().stream()
                .map(RestaurantResponse::from)
                .toList();
    }

    @Transactional
    public RestaurantResponse create(CreateRestaurantRequest request) {
        String ownerEmail = request.ownerEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(ownerEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "A user with this email already exists");
        }

        Restaurant restaurant = new Restaurant();
        restaurant.setName(request.restaurantName().trim());
        restaurant.setSlug(uniqueSlug(request.restaurantName()));
        restaurant.setGstin(request.gstin() == null || request.gstin().isBlank()
                ? null : request.gstin().trim());
        restaurant = restaurantRepository.save(restaurant);

        Branch mainBranch = new Branch();
        mainBranch.setRestaurantId(restaurant.getId());
        mainBranch.setName("Main Branch");
        branchRepository.save(mainBranch);

        User owner = new User();
        owner.setFullName(request.ownerName().trim());
        owner.setEmail(ownerEmail);
        owner.setPasswordHash(passwordEncoder.encode(request.ownerPassword()));
        owner.setRole(Role.OWNER);
        owner.setRestaurantId(restaurant.getId());
        userRepository.save(owner);

        return RestaurantResponse.from(restaurant);
    }

    private String uniqueSlug(String name) {
        String base = name.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-+|-+$)", "");
        if (base.isEmpty()) {
            base = "restaurant";
        }
        if (base.length() > 60) {
            base = base.substring(0, 60);
        }
        String slug = base;
        int counter = 2;
        while (restaurantRepository.existsBySlug(slug)) {
            slug = base + "-" + counter++;
        }
        return slug;
    }
}