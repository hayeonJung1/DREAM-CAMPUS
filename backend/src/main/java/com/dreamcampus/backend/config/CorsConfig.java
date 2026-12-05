package com.dreamcampus.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

import java.util.List;

/**
 * CORS 설정. 브라우저가 다른 출처(예: 포트가 다른 프론트 서버)에서 이 서버의 API를 호출할 수 있게 허용한다.
 * 필터로 등록해서, 이후에 만드는 로그인 확인 필터보다 먼저 실행되게 한다.
 */
@Configuration
public class CorsConfig {

    // 허용할 프론트 출처 패턴 (쉼표로 여러 개). 배포할 때는 application.properties 에서 실제 주소로 바꾼다.
    @Value("${app.cors.allowed-origin-patterns:http://localhost:[*],http://127.0.0.1:[*]}")
    private String[] allowedOriginPatterns;

    @Bean
    public FilterRegistrationBean<CorsFilter> corsFilter() {
        CorsFilter filter = new CorsFilter(corsSource(List.of(allowedOriginPatterns)));

        FilterRegistrationBean<CorsFilter> registration = new FilterRegistrationBean<>(filter);
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 10);   // 가장 먼저. 다른 필터(로그인 확인 등)는 이보다 뒤
        return registration;
    }

    // 어떤 출처·메서드·헤더를 허용할지 정한다 (테스트에서도 쓰려고 static 으로 분리)
    public static UrlBasedCorsConfigurationSource corsSource(List<String> originPatterns) {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(originPatterns);                    // 쿠키를 쓰므로 * 대신 패턴으로 지정
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "X-Requested-With"));
        configuration.setAllowCredentials(false);                                 // 세션 쿠키를 함께 보내는 요청 허용
        configuration.setMaxAge(3600L);                                           // preflight 결과를 1시간 동안 기억

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", configuration);              // /api 로 시작하는 주소에만 적용
        return source;
    }
}