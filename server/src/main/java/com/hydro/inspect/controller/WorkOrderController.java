package com.hydro.inspect.controller;

import com.hydro.inspect.common.ApiResponse;
import com.hydro.inspect.model.WorkOrder;
import com.hydro.inspect.service.WorkOrderService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/workorders")
public class WorkOrderController {

    private final WorkOrderService workOrderService;

    public WorkOrderController(WorkOrderService workOrderService) {
        this.workOrderService = workOrderService;
    }

    @GetMapping
    public ApiResponse list() {
        return ApiResponse.ok(workOrderService.list());
    }

    @PostMapping
    public ApiResponse create(@RequestBody Map<String, Object> body) {
        WorkOrder order = workOrderService.create(body);
        if (order == null) {
            return ApiResponse.fail(404, "病害不存在或参数缺失");
        }
        return ApiResponse.ok(order);
    }
}
