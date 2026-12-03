package com.dreamcampus.backend.user.dto;

import com.dreamcampus.backend.user.Member;

public record AuthResponse(
        Long userId,
        String email,
        String name,
        Byte grade,
        Integer dailyGoalMinutes,
        String role,
        String token
) {
    public static AuthResponse from(Member member) {
        return from(member, null);
    }

    public static AuthResponse from(Member member, String token) {
        return new AuthResponse(
                member.getUserId(),
                member.getEmail(),
                member.getName(),
                member.getGrade(),
                member.getDailyGoalMinutes(),
                member.getRole(),
                token
        );
    }
}