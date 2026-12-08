package com.platform.backend.service;

import com.platform.backend.dto.LoginRequest;
import com.platform.backend.dto.LoginResponse;
import com.platform.backend.dto.RegisterRequest;
import com.platform.backend.entity.User;

public interface UserService {
    User registerUser(RegisterRequest request);

    LoginResponse loginUser(LoginRequest request);

    LoginResponse loginOrRegisterWithGoogle(String email, String name);
}
