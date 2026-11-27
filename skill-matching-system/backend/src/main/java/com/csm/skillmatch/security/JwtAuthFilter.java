package com.csm.skillmatch.security;

import com.csm.skillmatch.entity.AppUser;
import com.csm.skillmatch.repository.AppUserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.Enumeration;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final String BEARER = "Bearer ";
    private static final String USER_HEADER = "X-User";

    private final JwtService jwtService;
    private final AppUserRepository userRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        HttpServletRequest effective = request;
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (header != null && header.startsWith(BEARER)) {
            Optional<String> username = jwtService.validateAndGetUsername(header.substring(BEARER.length()).trim());
            if (username.isPresent()) {
                Optional<AppUser> user = userRepository.findByUsernameIgnoreCase(username.get());
                if (user.isPresent() && user.get().isActive()) {
                    AppUser u = user.get();
                    var auth = new UsernamePasswordAuthenticationToken(
                            u.getUsername(), null, List.of(new SimpleGrantedAuthority("ROLE_" + u.getRole().name())));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                    effective = new UserHeaderRequest(request, u.getUsername());
                }
            }
        }
        chain.doFilter(effective, response);
    }

    private static final class UserHeaderRequest extends HttpServletRequestWrapper {
        private final String username;

        UserHeaderRequest(HttpServletRequest request, String username) {
            super(request);
            this.username = username;
        }

        @Override
        public String getHeader(String name) {
            return USER_HEADER.equalsIgnoreCase(name) ? username : super.getHeader(name);
        }

        @Override
        public Enumeration<String> getHeaders(String name) {
            return USER_HEADER.equalsIgnoreCase(name)
                    ? Collections.enumeration(List.of(username))
                    : super.getHeaders(name);
        }

        @Override
        public Enumeration<String> getHeaderNames() {
            Set<String> names = new HashSet<>(Collections.list(super.getHeaderNames()));
            names.add(USER_HEADER);
            return Collections.enumeration(names);
        }
    }
}