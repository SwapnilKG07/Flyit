package com.flyit.services;

import com.flyit.payload.dto.UserDTO;
import com.flyit.payload.response.AuthResponse;

public interface AuthService {
    AuthResponse login(String email, String password) throws Exception;
    AuthResponse signUp(UserDTO req) throws Exception;
}
