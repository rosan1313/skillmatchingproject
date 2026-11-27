package com.csm.skillmatch.service;

import com.csm.skillmatch.dto.ChangePasswordRequest;
import com.csm.skillmatch.dto.LoginRequest;
import com.csm.skillmatch.dto.LoginResponse;
import com.csm.skillmatch.dto.UserResponse;
import com.csm.skillmatch.entity.AppUser;
import com.csm.skillmatch.exception.BadRequestException;
import com.csm.skillmatch.exception.UnauthorizedException;
import com.csm.skillmatch.repository.AppUserRepository;
import com.csm.skillmatch.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String BAD_CREDENTIALS = "Invalid username or password.";

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;

    @Transactional(noRollbackFor = UnauthorizedException.class)
    public LoginResponse login(LoginRequest request) {
        AppUser user = userRepository.findByUsernameIgnoreCase(request.username().trim()).orElse(null);

        if (user == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            log.warn("Failed login for username '{}'", request.username());
            auditService.record(request.username(), "LOGIN_FAILED", "USER", user == null ? null : user.getId(), null);
            throw new UnauthorizedException(BAD_CREDENTIALS);
        }
        if (!user.isActive()) {
            auditService.record(user.getUsername(), "LOGIN_BLOCKED", "USER", user.getId(), "Account is deactivated");
            throw new UnauthorizedException("This account is deactivated. Contact your administrator.");
        }

        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);
        auditService.record(user.getUsername(), "LOGIN", "USER", user.getId(), "Role " + user.getRole());
        return new LoginResponse(jwtService.generate(user), jwtService.getExpirationSeconds(), UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public UserResponse me(String username) {
        return UserResponse.from(find(username));
    }

    @Transactional
    public void changePassword(String username, ChangePasswordRequest request) {
        AppUser user = find(username);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new BadRequestException("New password must be different from the current password.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        auditService.record(username, "PASSWORD_CHANGED", "USER", user.getId(), null);
    }

    private AppUser find(String username) {
        return userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new UnauthorizedException("Please sign in again."));
    }
}