package com.dreamcampus.backend.filter;

import com.dreamcampus.backend.common.CurrentUser;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LoginCheckFilterTest {

    private final CurrentUser currentUser = Mockito.mock(CurrentUser.class);
    private final LoginCheckFilter filter = new LoginCheckFilter(currentUser);

    @Test
    void 로그인하지_않고_보호된_주소를_호출하면_401이다() throws Exception {
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request("GET", "/api/study/subjects", false), response, chain);

        assertEquals(401, response.getStatus());
        assertTrue(response.getContentAsString().contains("\"success\":false"));
        assertNull(chain.getRequest());   // 컨트롤러로 보내지 않았다
    }

    @Test
    void 공개_주소는_로그인_없이_통과한다() throws Exception {
        assertPasses("POST", "/api/auth/login");
        assertPasses("GET", "/api/universities");
        assertPasses("GET", "/api/universities/1");
        assertPasses("GET", "/api/exams");
    }

    @Test
    void 공개_목록에_없는_요청은_로그인이_필요하다() throws Exception {
        assertRejected("POST", "/api/exams/3/grade");               // 채점
        assertRejected("GET", "/api/exams/3/questions/5/note");     // 오답노트
        assertRejected("GET", "/api/favorites/universities");       // 관심 대학
        assertRejected("POST", "/api/universities");                // 대학은 GET 만 공개
        assertRejected("GET", "/api/nothing");                      // 새 주소도 기본은 로그인 필요
    }

    @Test
    void 경로를_꾸며도_검사를_피할_수_없다() throws Exception {
        assertRejected("GET", "/api/study;x=1/subjects");
        assertRejected("GET", "//api//study//subjects");
    }

    @Test
    void 로그인한_요청은_통과하고_회원_번호가_담긴다() throws Exception {
        MockHttpServletRequest request = request("GET", "/api/study/subjects", true);
        MockFilterChain chain = new MockFilterChain();

        filter.doFilter(request, new MockHttpServletResponse(), chain);

        assertNotNull(chain.getRequest());
        assertEquals(7L, request.getAttribute(LoginCheckFilter.LOGIN_USER_ATTRIBUTE));
    }

    @Test
    void CORS_preflight_OPTIONS_요청은_검사하지_않는다() throws Exception {
        assertPasses("OPTIONS", "/api/study/subjects");
    }

    // ---------- 도우미 ----------

    private void assertPasses(String method, String path) throws Exception {
        MockFilterChain chain = new MockFilterChain();
        filter.doFilter(request(method, path, false), new MockHttpServletResponse(), chain);
        assertNotNull(chain.getRequest(), method + " " + path + " 는 통과해야 해요");
    }

    private void assertRejected(String method, String path) throws Exception {
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();
        filter.doFilter(request(method, path, false), response, chain);
        assertEquals(401, response.getStatus(), method + " " + path + " 는 401 이어야 해요");
        assertNull(chain.getRequest());
    }

    private MockHttpServletRequest request(String method, String path, boolean loggedIn) {
        MockHttpServletRequest request = new MockHttpServletRequest(method, path);
        Mockito.when(currentUser.getId(request))
                .thenReturn(loggedIn ? Optional.of(7L) : Optional.empty());
        return request;
    }
}