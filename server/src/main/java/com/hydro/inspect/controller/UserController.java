package com.hydro.inspect.controller;

import com.hydro.inspect.common.ApiResponse;
import com.hydro.inspect.model.User;
import com.hydro.inspect.store.DataStore;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final DataStore store;

    public UserController(DataStore store) {
        this.store = store;
    }

    @GetMapping
    public ApiResponse list() {
        List<User> users = new ArrayList<User>();
        for (User u : store.users.values()) {
            users.add(u.publicView());
        }
        users.sort(new Comparator<User>() {
            @Override
            public int compare(User a, User b) {
                return a.id.compareTo(b.id);
            }
        });
        return ApiResponse.ok(users);
    }

    @PutMapping("/{id}/status")
    public ApiResponse updateStatus(@PathVariable("id") Long id, @RequestBody Map<String, Object> body) {
        User user = store.users.get(id);
        if (user == null) {
            return ApiResponse.fail(404, "用户不存在");
        }
        if (body.get("status") == null) {
            return ApiResponse.fail(400, "缺少 status 参数");
        }
        int status;
        try {
            status = Integer.parseInt(body.get("status").toString());
        } catch (NumberFormatException e) {
            return ApiResponse.fail(400, "status 必须为 0 或 1");
        }
        user.status = status;
        return ApiResponse.ok(user.publicView());
    }
}
