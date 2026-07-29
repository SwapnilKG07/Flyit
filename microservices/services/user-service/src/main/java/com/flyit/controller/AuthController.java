package com.flyit.controller;

import com.flyit.payload.dto.UserDTO;
import com.flyit.payload.request.LoginRequest;
import com.flyit.payload.response.AuthResponse;
import com.flyit.services.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse>signup(@RequestBody @Valid UserDTO userDTO) throws Exception {
        AuthResponse authResponse=authService.signUp(userDTO);
        return  ResponseEntity.ok(authResponse);

    }

    @PostMapping("/login")
    public  ResponseEntity<AuthResponse> login(@RequestBody @Valid LoginRequest req) throws Exception {
        AuthResponse authResponse=authService.login(req.getEmail(),req.getPassword());
        return  ResponseEntity.ok(authResponse);
    }
}
