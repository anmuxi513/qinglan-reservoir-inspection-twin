package com.hydro.inspect.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hydro.inspect.common.ApiResponse;
import com.hydro.inspect.model.User;
import com.hydro.inspect.store.DataStore;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.nio.charset.StandardCharsets;

/**
 * Bearer token authentication for /api/**.
 * Business failures (including 401) are returned as HTTP 200 with a non-zero code,
 * matching the unified contract used by the front end.
 */
public class AuthInterceptor implements HandlerInterceptor {

    public static final String ATTR_USER_ID = "AUTH_USER_ID";
    public static final String ATTR_TOKEN = "AUTH_TOKEN";
    public static final String ATTR_ROLE = "AUTH_ROLE";

    private final DataStore store;
    private final boolean authEnabled;
    private final ObjectMapper mapper = new ObjectMapper();

    public AuthInterceptor(DataStore store, boolean authEnabled) {
        this.store = store;
        this.authEnabled = authEnabled;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        // 演示模式：关闭登录/权限校验，统一注入超级管理员身份，保证全部平台功能可直接使用
        if (!authEnabled) {
            User demo = store.findUserByUsername("admin");
            if (demo == null && !store.users.isEmpty()) demo = store.users.values().iterator().next();
            if (demo != null) {
                request.setAttribute(ATTR_USER_ID, demo.id);
                request.setAttribute(ATTR_ROLE, "SUPER_ADMIN");
            }
            return true;
        }
        String auth = request.getHeader("Authorization");
        String token = null;
        if (auth != null && auth.trim().length() > 0) {
            token = auth.trim();
            if (token.toLowerCase().startsWith("bearer ")) {
                token = token.substring(7).trim();
            }
        }
        Long userId = token == null ? null : store.tokens.get(token);
        if (userId == null) {
            response.setStatus(HttpServletResponse.SC_OK);
            response.setCharacterEncoding("UTF-8");
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write(mapper.writeValueAsString(ApiResponse.fail(401, "未登录或登录已过期")));
            return false;
        }
        User user = store.users.get(userId);
        if (user == null || user.status != 1) {
            response.setStatus(HttpServletResponse.SC_OK);
            response.setCharacterEncoding("UTF-8");
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write(mapper.writeValueAsString(ApiResponse.fail(403, "账号已停用，请联系管理员")));
            return false;
        }
        if (!allowed(user.role, request.getMethod(), request.getRequestURI())) {
            response.setStatus(HttpServletResponse.SC_OK);
            response.setCharacterEncoding("UTF-8");
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write(mapper.writeValueAsString(ApiResponse.fail(403, "当前角色无权限执行该操作")));
            return false;
        }
        request.setAttribute(ATTR_USER_ID, userId);
        request.setAttribute(ATTR_TOKEN, token);
        request.setAttribute(ATTR_ROLE, user.role);
        return true;
    }

    /**
     * 角色权限矩阵（MVP）：超管全量；工程管理员可建任务/复核/工单；巡检员可建任务/上传/识别；
     * 值班调度员可确认告警；领导与只读专家仅可读。后端强制，前端仅做展示层隐藏。
     */
    private boolean allowed(String role, String method, String uri) {
        if ("SUPER_ADMIN".equals(role)) {
            return true;
        }
        if (uri.startsWith("/api/v1/auth/")) {
            return true;
        }
        if (uri.startsWith("/api/v1/users")) {
            return false;
        }
        if ("GET".equalsIgnoreCase(method) || "OPTIONS".equalsIgnoreCase(method)) {
            return true;
        }
        if ("DELETE".equalsIgnoreCase(method)) {
            return false;
        }
        boolean manager = "PROJECT_ADMIN".equals(role);
        boolean inspector = "INSPECTOR".equals(role);
        boolean duty = "DUTY_DISPATCHER".equals(role);
        if (uri.startsWith("/api/v1/tasks")) {
            return manager || inspector;
        }
        if (uri.matches(".*/defects/[^/]+/review$")) {
            return manager;
        }
        if (uri.startsWith("/api/v1/workorders")) {
            return manager;
        }
        if (uri.matches(".*/alarms/[^/]+/ack$")) {
            return duty || manager;
        }
        return false;
    }
}
