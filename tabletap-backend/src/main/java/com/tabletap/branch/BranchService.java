package com.tabletap.branch;

import com.tabletap.branch.dto.BranchRequest;
import com.tabletap.branch.dto.BranchResponse;
import com.tabletap.common.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BranchService {

    private final BranchRepository branchRepository;

    public BranchService(BranchRepository branchRepository) {
        this.branchRepository = branchRepository;
    }

    @Transactional(readOnly = true)
    public List<BranchResponse> list(Long restaurantId) {
        return branchRepository.findAllByRestaurantIdOrderByIdAsc(restaurantId).stream()
                .map(BranchResponse::from)
                .toList();
    }

    @Transactional
    public BranchResponse create(Long restaurantId, BranchRequest request) {
        String name = request.name().trim();
        if (branchRepository.existsByRestaurantIdAndNameIgnoreCase(restaurantId, name)) {
            throw new ApiException(HttpStatus.CONFLICT, "A branch with this name already exists");
        }
        Branch branch = new Branch();
        branch.setRestaurantId(restaurantId);
        branch.setName(name);
        branch.setAddress(blankToNull(request.address()));
        branch.setPhone(blankToNull(request.phone()));
        return BranchResponse.from(branchRepository.save(branch));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}