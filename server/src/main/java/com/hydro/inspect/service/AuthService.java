package com.hydro.inspect.service;

import com.hydro.inspect.model.User;
import com.hydro.inspect.store.DataStore;
import org.springframework.stereotype.Service;

import javax.servlet.http.HttpServletRequest;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private final DataStore store;

    public AuthService(DataStore store) {
        this.store = store;
    }

    public Map<String, Object> login(String username, String password) {
        if (username == null || password == null) {
            return null;
        }
        User user = store.findUserByUsername(username.trim());
        if (user == null || !user.password.equals(password)) {
            return null;
        }
        if (user.status != 1) {
            return null;
        }
        String token = UUID.randomUUID().toString().replace("-", "");
        store.tokens.put(token, user.id);
        user.lastLogin = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date());
        Map<String, Object> data = new LinkedHashMap<String, Object>();
        data.put("token", token);
        data.put("user", user.publicView());
        return data;
    }

    public User currentUser(HttpServletRequest request) {
        Object userId = request.getAttribute("AUTH_USER_ID");
        if (userId == null) {
            return null;
        }
        return store.users.get(Long.valueOf(userId.toString()));
    }

    public String currentToken(HttpServletRequest request) {
        Object t = request.getAttribute("AUTH_TOKEN");
        return t == null ? null : t.toString();
    }

    public void logout(HttpServletRequest request) {
        String token = currentToken(request);
        if (token != null) {
            store.tokens.remove(token);
        }
    }
}
