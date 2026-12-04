package com.dreamcampus.backend.config;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.filter.CorsFilter;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class CorsConfigTest {

    private final CorsFilter filter = new CorsFilter(CorsConfig.corsSource(List.of("http://localhost:[*]")));

    @Test
    void 허용한_출처는_포트가_달라도_CORS_헤더가_붙는다() throws Exception {
        MockHttpServletResponse response = send("http://localhost:5174");

        assertEquals("http://localhost:5174", response.getHeader("Access-Control-Allow-Origin"));
        assertEquals("true", response.getHeader("Access-Control-Allow-Credentials"));
    }

    @Test
    void 허용하지_않은_출처는_403으로_막힌다() throws Exception {
        MockHttpServletResponse response = send("http://evil.example");

        assertEquals(403, response.getStatus());
        assertNull(response.getHeader("Access-Control-Allow-Origin"));
    }

    @Test
    void 출처가_없는_요청은_CORS와_상관없이_통과한다() throws Exception {
        MockHttpServletResponse response = send(null);

        assertEquals(200, response.getStatus());
    }

    private MockHttpServletResponse send(String origin) throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/universities");
        request.setServerName("localhost");
        request.setServerPort(8080);
        if (origin != null) {
            request.addHeader("Origin", origin);
        }
        MockHttpServletResponse response = new MockHttpServletResponse();
        filter.doFilter(request, response, new MockFilterChain());
        return response;
    }
}