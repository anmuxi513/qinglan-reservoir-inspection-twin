package com.hydro.inspect.controller;

import com.hydro.inspect.common.ApiResponse;
import com.hydro.inspect.model.Defect;
import com.hydro.inspect.service.DefectService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/defects")
public class DefectController {

    private final DefectService defectService;

    public DefectController(DefectService defectService) {
        this.defectService = defectService;
    }

    @GetMapping
    public ApiResponse list(@RequestParam(value = "status", required = false) String status,
                            @RequestParam(value = "category", required = false) String category,
                            @RequestParam(value = "level", required = false) String level,
                            @RequestParam(value = "page", required = false, defaultValue = "1") int page,
                            @RequestParam(value = "size", required = false, defaultValue = "20") int size) {
        return ApiResponse.ok(defectService.page(status, category, level, page, size));
    }

    @GetMapping("/geo")
    public ApiResponse geo() {
        return ApiResponse.ok(defectService.geoList());
    }

    @GetMapping("/{id}")
    public ApiResponse detail(@PathVariable("id") Long id) {
        Defect defect = defectService.get(id);
        if (defect == null) {
            return ApiResponse.fail(404, "病害不存在");
        }
        return ApiResponse.ok(defect);
    }

    @PostMapping("/{id}/review")
    public ApiResponse review(@PathVariable("id") Long id, @RequestBody Map<String, Object> body) {
        Defect defect = defectService.review(id, body);
        if (defect == null) {
            return ApiResponse.fail(404, "病害不存在");
        }
        return ApiResponse.ok(defect);
    }
}
