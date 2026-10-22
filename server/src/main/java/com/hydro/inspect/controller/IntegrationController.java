package com.hydro.inspect.controller;

import com.hydro.inspect.common.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import java.util.LinkedHashMap;
import java.util.Map;

/** AI 服务 / DJI 桥接 的平台聚合接口（同源代理，供前端模块使用）。 */
@RestController
@RequestMapping("/api/v1/integration")
public class IntegrationController {

    @Value("${integration.ai.base-url:http://127.0.0.1:8100}")
    private String aiBase;

    @Value("${integration.dji.base-url:http://127.0.0.1:8101}")
    private String djiBase;

    @Value("${integration.dji.token:dji-dev-token}")
    private String djiToken;

    @Value("${app.self-base-url:http://127.0.0.1:8080}")
    private String selfBase;

    private RestTemplate client(int connectMs, int readMs) {
        SimpleClientHttpRequestFactory f = new SimpleClientHttpRequestFactory();
        f.setConnectTimeout(connectMs);
        f.setReadTimeout(readMs);
        return new RestTemplate(f);
    }

    private String absolute(String url) {
        if (url == null) return url;
        String u = url.trim();
        if (u.isEmpty()) return u;
        if (u.startsWith("http://") || u.startsWith("https://")) return u;
        if (u.startsWith("/")) return selfBase + u;
        return selfBase + "/" + u;
    }

    private HttpHeaders jsonHeaders() {
        HttpHeaders h = new HttpHeaders();
        h.setContentType(MediaType.APPLICATION_JSON);
        h.setAccept(java.util.Collections.singletonList(MediaType.APPLICATION_JSON));
        return h;
    }

    private HttpHeaders djiHeaders() {
        HttpHeaders h = jsonHeaders();
        h.set("X-DJI-Token", djiToken);
        return h;
    }

    @GetMapping("/ai/status")
    public ApiResponse aiStatus() {
        try {
            RestTemplate rt = client(1500, 4000);
            Object health = rt.getForObject(aiBase + "/health", Map.class);
            Object models = rt.getForObject(aiBase + "/v1/models", Map.class);
            Map<String, Object> data = new LinkedHashMap<String, Object>();
            data.put("health", health);
            data.put("models", models);
            data.put("baseUrl", aiBase);
            return ApiResponse.ok(data);
        } catch (Exception e) {
            return ApiResponse.fail(503, "AI 服务不可达：" + e.getMessage());
        }
    }

    @PostMapping("/ai/infer")
    public ApiResponse aiInfer(@RequestBody Map<String, Object> body) {
        try {
            Map<String, Object> payload = new LinkedHashMap<String, Object>(body);
            payload.put("imageUrl", absolute(String.valueOf(body.get("imageUrl"))));
            RestTemplate rt = client(1500, 30000);
            Object result = rt.postForObject(aiBase + "/v1/infer",
                    new HttpEntity<Map<String, Object>>(payload, jsonHeaders()), Map.class);
            return ApiResponse.ok(result);
        } catch (Exception e) {
            return ApiResponse.fail(503, "AI 推理失败：" + e.getMessage());
        }
    }

    @GetMapping("/dji/status")
    public ApiResponse djiStatus() {
        try {
            RestTemplate rt = client(1500, 5000);
            Object health = rt.exchange(djiBase + "/health", HttpMethod.GET,
                    new HttpEntity<Object>(djiHeaders()), Map.class).getBody();
            Object devices = rt.exchange(djiBase + "/v1/devices", HttpMethod.GET,
                    new HttpEntity<Object>(djiHeaders()), Map.class).getBody();
            Map<String, Object> data = new LinkedHashMap<String, Object>();
            data.put("health", health);
            data.put("devices", devices);
            data.put("baseUrl", djiBase);
            return ApiResponse.ok(data);
        } catch (Exception e) {
            return ApiResponse.fail(503, "DJI 桥接不可达：" + e.getMessage());
        }
    }

    @GetMapping("/dji/events")
    public ApiResponse djiEvents() {
        try {
            RestTemplate rt = client(1500, 5000);
            Object events = rt.exchange(djiBase + "/v1/events?limit=40", HttpMethod.GET,
                    new HttpEntity<Object>(djiHeaders()), Map.class).getBody();
            return ApiResponse.ok(events);
        } catch (Exception e) {
            return ApiResponse.fail(503, "DJI 事件读取失败：" + e.getMessage());
        }
    }

    @PostMapping("/dji/events")
    public ApiResponse djiEvent(@RequestBody Map<String, Object> body) {
        try {
            RestTemplate rt = client(1500, 5000);
            Object result = rt.exchange(djiBase + "/v1/events", HttpMethod.POST,
                    new HttpEntity<Map<String, Object>>(body, djiHeaders()), Map.class).getBody();
            return ApiResponse.ok(result);
        } catch (Exception e) {
            return ApiResponse.fail(503, "DJI 事件上报失败：" + e.getMessage());
        }
    }

    @PostMapping("/dji/media")
    public ApiResponse djiMedia(@RequestBody Map<String, Object> body) {
        try {
            Map<String, Object> payload = new LinkedHashMap<String, Object>(body);
            payload.put("imageUrl", absolute(String.valueOf(body.get("imageUrl"))));
            RestTemplate rt = client(2000, 120000);
            Object result = rt.exchange(djiBase + "/v1/media", HttpMethod.POST,
                    new HttpEntity<Map<String, Object>>(payload, djiHeaders()), Map.class).getBody();
            return ApiResponse.ok(result);
        } catch (Exception e) {
            return ApiResponse.fail(503, "DJI 媒体接入失败：" + e.getMessage());
        }
    }

    @GetMapping("/dji/media/{id}")
    public ApiResponse djiMediaJob(@PathVariable("id") String id) {
        try {
            RestTemplate rt = client(1500, 5000);
            Object result = rt.exchange(djiBase + "/v1/media/" + id, HttpMethod.GET,
                    new HttpEntity<Object>(djiHeaders()), Map.class).getBody();
            return ApiResponse.ok(result);
        } catch (Exception e) {
            return ApiResponse.fail(503, "DJI 媒体任务读取失败：" + e.getMessage());
        }
    }
}