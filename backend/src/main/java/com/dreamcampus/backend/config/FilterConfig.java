package com.dreamcampus.backend.config;

import com.dreamcampus.backend.filter.RequestLoggingFilter;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;

/**
 * 필터 등록과 실행 순서.
 *  인코딩(스프링 부트 기본) → CORS(+10, CorsConfig) → 요청 로그(+20) → Spring Security(JWT 로그인 확인)
 * 로그인 확인은 JWT 도입 후 Spring Security(SecurityConfig, JwtAuthenticationFilter)가 맡는다.
 */
@Configuration
public class FilterConfig {

    @Bean
    public FilterRegistrationBean<RequestLoggingFilter> requestLoggingFilter() {
        FilterRegistrationBean<RequestLoggingFilter> registration =
                new FilterRegistrationBean<>(new RequestLoggingFilter());
        registration.addUrlPatterns("/api/*");
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 20);
        return registration;
    }
}