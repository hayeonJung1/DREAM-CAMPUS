package com.dreamcampus.backend.filter;

import com.dreamcampus.backend.common.CurrentUser;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.util.AntPathMatcher;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

/**
 * 로그인이 필요한 요청을 컨트롤러에 닿기 전에 걸러낸다.
 * /api 아래는 기본이 "로그인 필요"이고, 아래 PUBLIC 목록에 있는 주소만 로그인 없이 열린다.
 * (새 API를 만들면 자동으로 로그인이 걸려서, 열어야 하는 주소만 PUBLIC 에 적으면 된다)
 */
public class LoginCheckFilter extends OncePerRequestFilter {

    /** 검사를 통과한 요청에 로그인한 회원 번호를 담아 두는 속성 이름 */
    public static final String LOGIN_USER_ATTRIBUTE = "loginUserId";

    // method 가 null 이면 모든 요청 방식
    private record Rule(String method, String pattern) {
        boolean matches(String requestMethod, String path, AntPathMatcher matcher) {
            return (method == null || method.equalsIgnoreCase(requestMethod)) && matcher.match(pattern, path);
        }
    }

    // 로그인 없이 열어 둘 주소
    private static final List<Rule> PUBLIC = List.of(
            new Rule(null, "/api/auth/**"),             // 회원가입, 로그인, 로그아웃, 내 정보(/me 는 컨트롤러가 401 을 처리)
            new Rule("GET", "/api/universities/**"),    // 대학 조회 (로그인하면 관심 여부만 더 내려간다)
            new Rule("GET", "/api/exams"));             // 모의고사 과목 목록

    private final AntPathMatcher matcher = new AntPathMatcher();
    private final CurrentUser currentUser;

    public LoginCheckFilter(CurrentUser currentUser) {
        this.currentUser = currentUser;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        // CORS preflight 는 쿠키가 없어서 로그인 검사 대상이 아니다
        return "OPTIONS".equalsIgnoreCase(request.getMethod());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String path = normalize(request);
        String method = request.getMethod();

        boolean isPublic = PUBLIC.stream().anyMatch(rule -> rule.matches(method, path, matcher));
        if (isPublic) {
            chain.doFilter(request, response);
            return;
        }

        Optional<Long> userId = currentUser.getId(request);
        if (userId.isEmpty()) {
            FilterResponses.writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "로그인이 필요합니다.");
            return;   // 컨트롤러로 보내지 않는다
        }

        request.setAttribute(LOGIN_USER_ATTRIBUTE, userId.get());
        chain.doFilter(request, response);
    }

    // 검사를 피하려고 경로를 꾸민 요청을 바로잡는다: /api/study;x=1/subjects, //api//study → /api/study/subjects
    private String normalize(HttpServletRequest request) {
        String uri = request.getRequestURI();
        String context = request.getContextPath();
        String path = (context != null && !context.isEmpty() && uri.startsWith(context))
                ? uri.substring(context.length())
                : uri;
        return path.replaceAll(";[^/]*", "").replaceAll("/{2,}", "/");
    }
}