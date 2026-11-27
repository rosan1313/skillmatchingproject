package com.csm.skillmatch.config;

import com.csm.skillmatch.entity.AppUser;
import com.csm.skillmatch.enums.Role;
import com.csm.skillmatch.repository.AppUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class UserSeeder implements CommandLineRunner {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed-users:true}")
    private boolean seedEnabled;

    @Override
    public void run(String... args) {
        if (!seedEnabled || userRepository.count() > 0) {
            return;
        }
        create("admin", "System Administrator", "admin@example.com", "Admin@123", Role.ADMIN);
        create("manager", "Management User", "manager@example.com", "Manager@123", Role.MANAGEMENT);
        create("lnd", "L&K Coordinator", "lnd@example.com", "Lnd@12345", Role.LND);
        create("viewer", "Read Only User", "viewer@example.com", "Viewer@123", Role.VIEWER);
        log.warn("Seeded demo users with default passwords - change them now.");
    }

    private void create(String username, String fullName, String email, String password, Role role) {
        AppUser u = new AppUser();
        u.setUsername(username);
        u.setFullName(fullName);
        u.setEmail(email);
        u.setRole(role);
        u.setPasswordHash(passwordEncoder.encode(password));
        userRepository.save(u);
    }
}