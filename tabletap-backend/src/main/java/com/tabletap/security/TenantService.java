package com.tabletap.security;

import com.tabletap.common.exception.ApiException;
import com.tabletap.user.User;
import com.tabletap.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/**
 * The single place that answers "which restaurant does this user belong to?".
 * The id is read from the database, never from the request, so a client can not fake it.
 */
@Service
public class TenantService {

    private final UserRepository userRepository;

    public TenantService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Long requireRestaurantId(AuthUser authUser) {
        return userRepository.findById(authUser.id())
                .filter(User::isActive)
                .map(User::getRestaurantId)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN,
                        "No restaurant is assigned to this account"));
    }
}