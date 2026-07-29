package com.flyit.mapper;

import com.flyit.model.User;
import com.flyit.payload.dto.UserDTO;

public class UserMapper {
    public static UserDTO toDTO(User user){
        if(user==null)return  null;
        return UserDTO.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .role(user.getRole())
                .lastLogin(user.getLastLogin())
                .build();
    }
}
