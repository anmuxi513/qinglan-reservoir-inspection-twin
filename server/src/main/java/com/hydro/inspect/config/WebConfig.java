package com.hydro.inspect.config;

import com.hydro.inspect.persistence.PersistenceInterceptor;
import com.hydro.inspect.persistence.PersistenceService;
import com.hydro.inspect.store.DataStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final DataStore store;
    private final PersistenceService persistenceService;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    @Value("${app.auth.enabled:false}")
    private boolean authEnabled;

    public WebConfig(DataStore store, PersistenceService persistenceService) {
        this.store = store;
        this.persistenceService = persistenceService;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new AuthInterceptor(store, authEnabled))
                .addPathPatterns("/api/**")
                .excludePathPatterns("/api/v1/auth/login", "/api/v1/health");
        // 持久化：所有写请求结束后按需全量刷新到 H2/MySQL（AI 异步写入由 @Scheduled 兜底）
        registry.addInterceptor(new PersistenceInterceptor(persistenceService))
                .addPathPatterns("/api/**");
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:5173", "http://127.0.0.1:5173")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .exposedHeaders("Authorization")
                .allowCredentials(true)
                .maxAge(3600);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = Paths.get(uploadDir).toAbsolutePath().normalize().toUri().toString();
        registry.addResourceHandler("/uploads/**").addResourceLocations(location);
    }
}
