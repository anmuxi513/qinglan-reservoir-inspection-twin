package com.hydro.inspect.controller;

import com.hydro.inspect.common.ApiResponse;
import com.hydro.inspect.model.AiJob;
import com.hydro.inspect.store.DataStore;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    private final DataStore store;

    public AiController(DataStore store) {
        this.store = store;
    }

    @GetMapping("/jobs/{jobId}")
    public ApiResponse job(@PathVariable("jobId") Long jobId) {
        AiJob job = store.jobs.get(jobId);
        if (job == null) {
            return ApiResponse.fail(404, "识别任务不存在");
        }
        return ApiResponse.ok(job);
    }
}
