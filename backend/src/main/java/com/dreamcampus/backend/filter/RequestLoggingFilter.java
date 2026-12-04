package com.dreamcampus.backend.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

/**
 * 모든 /api 요청의 방식, 주소, 응답 상태, 처리 시간을 한 줄로 기록한다.
 * 요청 본문과 쿼리 문자열은 개인정보가 있을 수 있어서 기록하지 않는다.
 */
@Slf4j
public class RequestLoggingFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        long start = System.nanoTime();
        try {
            chain.doFilter(request, response);
        } finally {
            long elapsed = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
            int status = response.getStatus();

            if (status >= 500) {
                log.warn("요청 {} {} → {} ({}ms)", request.getMethod(), request.getRequestURI(), status, elapsed);
            } else {
                log.debug("요청 {} {} → {} ({}ms)", request.getMethod(), request.getRequestURI(), status, elapsed);
            }
        }
    }
}