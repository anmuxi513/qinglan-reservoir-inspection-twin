package com.hydro.inspect.controller;

import com.hydro.inspect.common.ApiResponse;
import com.hydro.inspect.store.DataStore;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    private final DataStore store;

    public HealthController(DataStore store) {
        this.store = store;
    }

    @GetMapping("/api/v1/health")
    public ApiResponse health() {
        return ApiResponse.ok(DataStore.map(
                "status", "UP",
                "app", "hydro-inspect-backend",
                "version", "1.0.0",
                "users", store.users.size(),
                "uploadDir", store.getUploadPath().toString()
        ));
    }
}
