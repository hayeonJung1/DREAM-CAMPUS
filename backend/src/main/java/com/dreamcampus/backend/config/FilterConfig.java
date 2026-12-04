package com.dreamcampus.backend.config;

import com.dreamcampus.backend.common.CurrentUser;
import com.dreamcampus.backend.filter.LoginCheckFilter;
import com.dreamcampus.backend.filter.RequestLoggingFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;

/**
 * 필터 등록과 실행 순서.
 *  인코딩(스프링 부트 기본) → CORS(+10, CorsConfig) → 요청 로그(+20) → 로그인 확인(+30)
 * 로그가 로그인 확인보다 앞이라서 거절된 요청(401)도 기록되고, CORS 가 가장 앞이라서 거절 응답에도 CORS 헤더가 붙는다.
 */
@Configuration
@RequiredArgsConstructor
public class FilterConfig {

    private final CurrentUser currentUser;

    @Bean
    public FilterRegistrationBean<RequestLoggingFilter> requestLoggingFilter() {
        FilterRegistrationBean<RequestLoggingFilter> registration =
                new FilterRegistrationBean<>(new RequestLoggingFilter());
        registration.addUrlPatterns("/api/*");
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 20);
        return registration;
    }

    @Bean
    public FilterRegistrationBean<LoginCheckFilter> loginCheckFilter() {
        FilterRegistrationBean<LoginCheckFilter> registration =
                new FilterRegistrationBean<>(new LoginCheckFilter(currentUser));
        registration.addUrlPatterns("/api/*");
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 30);
        return registration;
    }
}