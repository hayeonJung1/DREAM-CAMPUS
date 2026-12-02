package com.dreamcampus.backend.auth;

import com.dreamcampus.backend.common.ApiResponse;
import com.dreamcampus.backend.common.exception.ApiException;
import com.dreamcampus.backend.user.Member;
import com.dreamcampus.backend.user.dto.AuthResponse;
import com.dreamcampus.backend.user.dto.LoginRequest;
import com.dreamcampus.backend.user.dto.RegisterRequest;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Void> register(@Valid @RequestBody RegisterRequest request) {
        authService.register(request);
        return ApiResponse.ok("회원가입이 완료되었습니다.", null);
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest servletRequest
    ) {
        Member member = authService.getAuthenticatedMember(request);   // 실패하면 ApiException(401)이 던져진다

        HttpSession existingSession = servletRequest.getSession(false);
        if (existingSession != null) {
            existingSession.invalidate();
        }

        HttpSession session = servletRequest.getSession(true);
        session.setAttribute("loginMemberId", member.getUserId());

        return ApiResponse.ok("로그인되었습니다.", AuthResponse.from(member));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(HttpServletRequest servletRequest) {
        HttpSession session = servletRequest.getSession(false);

        if (session != null) {
            session.invalidate();
        }

        return ApiResponse.ok("로그아웃되었습니다.", null);
    }

    @GetMapping("/me")
    public ApiResponse<AuthResponse> me(HttpServletRequest servletRequest) {
        HttpSession session = servletRequest.getSession(false);

        if (session == null) {
            throw ApiException.unauthorized("로그인이 필요합니다.");
        }

        if (!(session.getAttribute("loginMemberId") instanceof Long userId)) {
            session.invalidate();
            throw ApiException.unauthorized("로그인 정보가 유효하지 않습니다.");
        }

        Member member = authService.findById(userId).orElse(null);

        if (member == null) {   // 세션은 있는데 회원이 사라진 경우
            session.invalidate();
            throw ApiException.unauthorized("로그인 정보가 유효하지 않습니다.");
        }

        return ApiResponse.ok("회원 정보 조회에 성공했습니다.", AuthResponse.from(member));
    }
}