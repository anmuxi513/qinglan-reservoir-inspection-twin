package com.hydro.inspect.persistence;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

/**
 * Flush the in-memory store to the database after every mutating HTTP request.
 * The scheduled fallback in {@link PersistenceService} covers non-HTTP writes
 * (e.g. mock recognition job progress written by an async thread).
 */
public class PersistenceInterceptor implements HandlerInterceptor {

    private static final Logger log = LoggerFactory.getLogger(PersistenceInterceptor.class);

    private final PersistenceService persistenceService;

    public PersistenceInterceptor(PersistenceService persistenceService) {
        this.persistenceService = persistenceService;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response,
                                Object handler, Exception ex) {
        String method = request.getMethod();
        if ("GET".equalsIgnoreCase(method) || "HEAD".equalsIgnoreCase(method)
                || "OPTIONS".equalsIgnoreCase(method)) {
            return;
        }
        try {
            persistenceService.flushIfChanged();
        } catch (Exception e) {
            // 持久化失败不阻断业务响应，但必须可观测
            log.error("[persistence] flush after {} {} failed: {}", method, request.getRequestURI(), e.toString());
        }
    }
}
