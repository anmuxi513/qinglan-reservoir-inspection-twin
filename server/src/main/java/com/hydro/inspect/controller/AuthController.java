package com.hydro.inspect.controller;

import com.hydro.inspect.common.ApiResponse;
import com.hydro.inspect.model.User;
import com.hydro.inspect.service.AuthService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ApiResponse login(@RequestBody Map<String, Object> body) {
        String username = body.get("username") == null ? null : body.get("username").toString();
        String password = body.get("password") == null ? null : body.get("password").toString();
        Map<String, Object> data = authService.login(username, password);
        if (data == null) {
            return ApiResponse.fail(401, "用户名或密码错误");
        }
        return ApiResponse.ok(data);
    }

    @GetMapping("/user-info")
    public ApiResponse userInfo(HttpServletRequest request) {
        User user = authService.currentUser(request);
        if (user == null) {
            return ApiResponse.fail(401, "未登录或登录已过期");
        }
        return ApiResponse.ok(user.publicView());
    }

    @PostMapping("/logout")
    public ApiResponse logout(HttpServletRequest request) {
        authService.logout(request);
        return ApiResponse.ok(true);
    }
}
