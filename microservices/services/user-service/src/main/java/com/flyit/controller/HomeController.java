package com.flyit.controller;

import com.flyit.payload.response.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping("/")
    public ApiResponse homeController() {
        return new ApiResponse("Hello from user service.");
    }
}
