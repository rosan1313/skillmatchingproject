package com.csm.skillmatch.service;

import com.csm.skillmatch.dto.PasswordResetRequest;
import com.csm.skillmatch.dto.UserRequest;
import com.csm.skillmatch.dto.UserResponse;
import com.csm.skillmatch.dto.UserUpdateRequest;
import com.csm.skillmatch.entity.AppUser;
import com.csm.skillmatch.enums.Role;
import com.csm.skillmatch.exception.BadRequestException;
import com.csm.skillmatch.exception.ConflictException;
import com.csm.skillmatch.exception.ResourceNotFoundException;
import com.csm.skillmatch.repository.AppUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<UserResponse> getAll() {
        return userRepository.findAll().stream()
                .sorted((a, b) -> a.getUsername().compareToIgnoreCase(b.getUsername()))
                .map(UserResponse::from)
                .toList();
    }

    @Transactional
    public UserResponse create(UserRequest request, String actor) {
        String username = request.username().trim();
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ConflictException("Username '" + username + "' already exists.");
        }
        AppUser u = new AppUser();
        u.setUsername(username);
        u.setFullName(request.fullName().trim());
        u.setEmail(blankToNull(request.email()));
        u.setRole(request.role());
        u.setPasswordHash(passwordEncoder.encode(request.password()));
        u = userRepository.save(u);
        auditService.record(actor, "USER_CREATED", "USER", u.getId(), username + " as " + u.getRole());
        return UserResponse.from(u);
    }

    @Transactional
    public UserResponse update(Long id, UserUpdateRequest request, String actor) {
        AppUser u = get(id);
        boolean isSelf = u.getUsername().equalsIgnoreCase(actor);
        if (isSelf && (!request.active() || request.role() != u.getRole())) {
            throw new BadRequestException("You cannot change your own role or deactivate your own account.");
        }
        boolean losesAdmin = u.getRole() == Role.ADMIN && u.isActive()
                && (request.role() != Role.ADMIN || !request.active());
        if (losesAdmin && userRepository.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {
            throw new BadRequestException("At least one active ADMIN is required.");
        }
        String before = u.getRole() + "/" + (u.isActive() ? "active" : "inactive");
        u.setFullName(request.fullName().trim());
        u.setEmail(blankToNull(request.email()));
        u.setRole(request.role());
        u.setActive(request.active());
        u = userRepository.save(u);
        auditService.record(actor, "USER_UPDATED", "USER", u.getId(),
                u.getUsername() + ": " + before + " -> " + u.getRole() + "/" + (u.isActive() ? "active" : "inactive"));
        return UserResponse.from(u);
    }

    @Transactional
    public void resetPassword(Long id, PasswordResetRequest request, String actor) {
        AppUser u = get(id);
        u.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(u);
        auditService.record(actor, "PASSWORD_RESET", "USER", u.getId(), u.getUsername());
    }

    private AppUser get(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User " + id + " not found."));
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}