package com.dreamcampus.backend.auth;

import com.dreamcampus.backend.common.exception.ApiException;
import com.dreamcampus.backend.user.Member;
import com.dreamcampus.backend.user.MemberRepository;
import com.dreamcampus.backend.user.dto.LoginRequest;
import com.dreamcampus.backend.user.dto.RegisterRequest;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Optional;

@Service
public class AuthService {

    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    public AuthService(
            MemberRepository memberRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager
    ) {
        this.memberRepository = memberRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
    }

    public Member register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String name = request.name().trim();

        if (memberRepository.existsByEmail(email)) {
            throw ApiException.conflict("이미 가입된 이메일입니다.");
        }

        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw ApiException.badRequest("비밀번호는 UTF-8 기준 72바이트 이내로 입력해 주세요.");
        }

        String encodedPassword = passwordEncoder.encode(request.password());
        Member member = Member.create(email, encodedPassword, name);

        return memberRepository.save(member);
    }

    public Member getAuthenticatedMember(LoginRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, request.password())
            );
        } catch (DisabledException exception) {
            throw ApiException.forbidden("이용이 제한된 계정입니다.");
        } catch (AuthenticationException exception) {
            throw ApiException.unauthorized("이메일 또는 비밀번호가 올바르지 않습니다.");
        }

        return memberRepository.findByEmail(email)
                .orElseThrow(() -> ApiException.unauthorized("회원 정보를 확인할 수 없습니다."));
    }

    public Optional<Member> findById(Long userId) {
        return memberRepository.findById(userId);
    }
}