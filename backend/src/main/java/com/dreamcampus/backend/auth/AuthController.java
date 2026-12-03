package com.dreamcampus.backend.auth;

import com.dreamcampus.backend.common.ApiResponse;
import com.dreamcampus.backend.common.exception.ApiException;
import com.dreamcampus.backend.security.CustomUserDetails;
import com.dreamcampus.backend.security.JwtTokenProvider;
import com.dreamcampus.backend.user.Member;
import com.dreamcampus.backend.user.dto.AuthResponse;
import com.dreamcampus.backend.user.dto.LoginRequest;
import com.dreamcampus.backend.user.dto.RegisterRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtTokenProvider tokenProvider;

    public AuthController(
            AuthService authService,
            JwtTokenProvider tokenProvider
    ) {
        this.authService = authService;
        this.tokenProvider = tokenProvider;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Void> register(@Valid @RequestBody RegisterRequest request) {
        authService.register(request);
        return ApiResponse.ok("회원가입이 완료되었습니다.", null);
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        Member member = authService.getAuthenticatedMember(request);
        String token = tokenProvider.generateToken(member.getEmail());

        return ApiResponse.ok(
                "로그인되었습니다.",
                AuthResponse.from(member, token)
        );
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout() {
        return ApiResponse.ok("로그아웃되었습니다.", null);
    }

    @GetMapping("/me")
    public ApiResponse<AuthResponse> me(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Member member = authService.findById(userDetails.getUserId())
                .orElseThrow(() ->
                        ApiException.unauthorized("회원 정보를 확인할 수 없습니다."));

        return ApiResponse.ok(
                "회원 정보 조회에 성공했습니다.",
                AuthResponse.from(member, null)
        );
    }
}