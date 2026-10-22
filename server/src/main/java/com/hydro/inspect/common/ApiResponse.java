package com.hydro.inspect.common;

/**
 * Unified API response: {code, msg, data}. code == 0 means success.
 */
public class ApiResponse {
    public int code;
    public String msg;
    public Object data;

    public ApiResponse() {
    }

    public ApiResponse(int code, String msg, Object data) {
        this.code = code;
        this.msg = msg;
        this.data = data;
    }

    public static ApiResponse ok(Object data) {
        return new ApiResponse(0, "success", data);
    }

    public static ApiResponse ok() {
        return new ApiResponse(0, "success", true);
    }

    public static ApiResponse fail(int code, String msg) {
        return new ApiResponse(code, msg, null);
    }
}
