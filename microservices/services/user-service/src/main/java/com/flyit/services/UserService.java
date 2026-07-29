package com.flyit.services;

import com.flyit.model.User;
import com.flyit.payload.dto.UserDTO;

import java.util.List;

public interface UserService {
    UserDTO getUserByEmail(String email) throws Exception;
    UserDTO getUserById(Long Id) throws Exception;
    List<UserDTO> getAllUsers();
}
