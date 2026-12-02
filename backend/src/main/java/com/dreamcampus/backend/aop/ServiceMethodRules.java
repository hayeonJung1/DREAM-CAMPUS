package com.dreamcampus.backend.aop;

import java.util.List;

/** 서비스 메서드 이름 규칙. 트랜잭션 어드바이스와 이름 규칙 테스트가 같은 값을 쓴다. */
public final class ServiceMethodRules {

    // 데이터를 바꾸지 않는 메서드 → 읽기 전용 트랜잭션
    public static final List<String> READ_ONLY = List.of("get*", "find*", "list*", "search*");

    // 데이터를 바꾸는 메서드 → 쓰기 트랜잭션
    // getOrCreate* 는 get* 보다 패턴이 길어서 먼저 적용된다 (없으면 만드는 메서드는 쓰기)
    public static final List<String> WRITE = List.of(
            "create*", "add*", "save*", "register*", "update*", "rename*", "delete*", "remove*",
            "start*", "pause*", "resume*", "stop*", "grade*", "getOrCreate*");

    private ServiceMethodRules() {
    }
}