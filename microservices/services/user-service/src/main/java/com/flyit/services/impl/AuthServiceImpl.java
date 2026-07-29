package com.flyit.services.impl;

import com.flyit.config.JwtProvider;
import com.flyit.enums.UserRole;
import com.flyit.mapper.UserMapper;
import com.flyit.model.User;
import com.flyit.payload.dto.UserDTO;
import com.flyit.payload.response.AuthResponse;
import com.flyit.repository.UserRepository;
import com.flyit.services.AuthService;
import com.flyit.services.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import java.util.ArrayList;
import java.util.List;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    private final JwtProvider jwtProvider;
    private final CustomUserDetailsService customUserDetailsService;

    @Override
    public AuthResponse signUp(UserDTO req) throws Exception {
        User user = repository.findByEmail(req.getEmail());
        if (user != null) {
            throw new Exception("User with this email already exists");
        }
        if (req.getRole() == UserRole.ROLE_SYSTEM_ADMIN) {
            throw new Exception("You cannot register as system admin");
        }
        User newUser = User.builder().
                fullName(req.getFullName())
                .email(req.getEmail()).
                phone(req.getPhone()).
                role(req.getRole()).
                createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .lastLogin(LocalDateTime.now()).
                password(passwordEncoder.encode(req.getPassword())).
                build();

        User createdUser = repository.save(newUser);
        List<GrantedAuthority> authorities = new ArrayList<>();
        authorities.add(new SimpleGrantedAuthority(createdUser.getRole().toString()));
        Authentication authentication = new UsernamePasswordAuthenticationToken(createdUser.getEmail(), createdUser.getPassword(), authorities);
        String jwt = jwtProvider.generateToken(authentication, createdUser.getId());
        AuthResponse authResponse = new AuthResponse();
        authResponse.setJwt(jwt);
        authResponse.setUser(UserMapper.toDTO(createdUser));
        authResponse.setTitle("Welcome " + createdUser.getFullName());
        authResponse.setMessage("Registered successfully.");
        return authResponse;

    }

    @Override
    public AuthResponse login(String email, String password) throws Exception {
        Authentication authentication=authenticate(email,password);
        User user=repository.findByEmail(email);
        user.setLastLogin(LocalDateTime.now());
        repository.save(user);

        String  jwt=jwtProvider.generateToken(authentication,user.getId());

        AuthResponse authResponse = new AuthResponse();
        authResponse.setJwt(jwt);
        authResponse.setUser(UserMapper.toDTO(user));
        authResponse.setTitle("Welcome back " + user.getFullName());
        authResponse.setMessage("Logged in successfully.");

        return authResponse;
    }


    private Authentication authenticate(String email, String password) throws Exception {
        UserDetails userDetails = customUserDetailsService.loadUserByUsername(email);
        if (!passwordEncoder.matches(
                password, userDetails.getPassword()
        )) {
            throw new Exception("Invalid password");
        }

        return new UsernamePasswordAuthenticationToken(userDetails,
                null,
                userDetails.getAuthorities());
    }
}
