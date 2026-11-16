package com.hydro.inspect.controller;

import com.hydro.inspect.common.ApiResponse;
import com.hydro.inspect.model.RecognitionJob;
import com.hydro.inspect.model.InspectTask;
import com.hydro.inspect.service.RecognitionService;
import com.hydro.inspect.service.TaskService;
import com.hydro.inspect.store.DataStore;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/tasks")
public class TaskController {

    private final TaskService taskService;
    private final RecognitionService aiService;

    public TaskController(TaskService taskService, RecognitionService aiService) {
        this.taskService = taskService;
        this.aiService = aiService;
    }

    @GetMapping
    public ApiResponse list() {
        return ApiResponse.ok(taskService.list());
    }

    @PostMapping
    public ApiResponse create(@RequestBody Map<String, Object> body) {
        InspectTask task = taskService.create(body);
        return ApiResponse.ok(task);
    }

    @GetMapping("/{id}")
    public ApiResponse detail(@PathVariable("id") Long id) {
        Map<String, Object> data = taskService.detail(id);
        if (data == null) {
            return ApiResponse.fail(404, "任务不存在");
        }
        return ApiResponse.ok(data);
    }

    @PostMapping("/{id}/images")
    public ApiResponse upload(@PathVariable("id") Long id,
                              @RequestParam(value = "files", required = false) MultipartFile[] files) {
        List<Map<String, Object>> result = taskService.upload(id, files);
        if (result == null) {
            return ApiResponse.fail(404, "任务不存在");
        }
        return ApiResponse.ok(result);
    }

    @PostMapping("/{id}/recognize")
    public ApiResponse recognize(@PathVariable("id") Long id) {
        if (taskService.recognizeTask(id) == null) {
            return ApiResponse.fail(404, "任务不存在");
        }
        RecognitionJob job = aiService.startJob(id);
        if (job == null) {
            return ApiResponse.fail(404, "任务不存在");
        }
        Map<String, Object> data = new LinkedHashMap<String, Object>();
        data.put("jobId", job.id);
        data.put("status", job.status);
        data.put("total", job.total);
        return ApiResponse.ok(data);
    }
}
