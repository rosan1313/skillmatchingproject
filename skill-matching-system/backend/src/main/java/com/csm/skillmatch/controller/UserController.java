package com.csm.skillmatch.controller;

import com.csm.skillmatch.dto.PasswordResetRequest;
import com.csm.skillmatch.dto.UserRequest;
import com.csm.skillmatch.dto.UserResponse;
import com.csm.skillmatch.dto.UserUpdateRequest;
import com.csm.skillmatch.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping
    public List<UserResponse> getAll() {
        return userService.getAll();
    }

    @PostMapping
    public ResponseEntity<UserResponse> create(@Valid @RequestBody UserRequest request, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.create(request, auth.getName()));
    }

    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UserUpdateRequest request,
                               Authentication auth) {
        return userService.update(id, request, auth.getName());
    }

    @PostMapping("/{id}/reset-password")
    public ResponseEntity<Void> resetPassword(@PathVariable Long id, @Valid @RequestBody PasswordResetRequest request,
                                              Authentication auth) {
        userService.resetPassword(id, request, auth.getName());
        return ResponseEntity.noContent().build();
    }
}