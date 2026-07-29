package com.flyit.payload.response;


import com.flyit.payload.dto.UserDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private  String jwt;
    private  String message;
    private String title;
    private String error;
    private UserDTO user;

}
