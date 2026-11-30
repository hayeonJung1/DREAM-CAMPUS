package com.dreamcampus.backend.auth;

import com.dreamcampus.backend.common.exception.ApiException;
import com.dreamcampus.backend.user.Member;
import com.dreamcampus.backend.user.MemberRepository;
import com.dreamcampus.backend.user.dto.LoginRequest;
import com.dreamcampus.backend.user.dto.RegisterRequest;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Optional;

@Service
public class AuthService {

    private final MemberRepository memberRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthService(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @Transactional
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

    @Transactional(readOnly = true)
    public Member authenticate(LoginRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);

        // 이메일이 없는 경우와 비밀번호가 틀린 경우를 같은 메시지로 처리한다 (어느 쪽이 틀렸는지 알려주지 않는다)
        Member member = memberRepository.findByEmail(email)
                .orElseThrow(() -> ApiException.unauthorized("이메일 또는 비밀번호가 올바르지 않습니다."));

        if (!passwordEncoder.matches(request.password(), member.getPassword())) {
            throw ApiException.unauthorized("이메일 또는 비밀번호가 올바르지 않습니다.");
        }

        return member;
    }

    // 회원이 없으면 비어 있는 Optional (호출하는 쪽이 로그인 정보를 정리할 수 있게 예외 대신 돌려준다)
    @Transactional(readOnly = true)
    public Optional<Member> findById(Long userId) {
        return memberRepository.findById(userId);
    }
}