package com.hydro.inspect.common;

import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(Exception.class)
    public ApiResponse handle(Exception e) {
        return ApiResponse.fail(500, "服务内部错误: " + e.getClass().getSimpleName() + " - " + e.getMessage());
    }
}
