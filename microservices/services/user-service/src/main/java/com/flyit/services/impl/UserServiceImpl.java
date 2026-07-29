package com.flyit.services.impl;

import com.flyit.mapper.UserMapper;
import com.flyit.model.User;
import com.flyit.payload.dto.UserDTO;
import com.flyit.repository.UserRepository;
import com.flyit.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository repository;

    @Override
    public UserDTO getUserByEmail(String email) throws Exception {
        User user = repository.findByEmail(email);
        if (user == null) {
            throw new Exception("User not found with email.");
        }
        return UserMapper.toDTO(user);
    }

    @Override
    public UserDTO getUserById(Long Id) throws Exception {
        User user = repository.findById(Id).orElseThrow(
                () -> new Exception("User not fount with id.")
        );
        return UserMapper.toDTO(user);
    }

    @Override
    public List<UserDTO> getAllUsers() {
        return repository.findAll().stream().map(UserMapper::toDTO).collect(Collectors.toList());
    }
}
