package com.dreamcampus.backend.aop;

/** AOP 공통 설정값. 포인트컷과 어드바이스 실행 순서를 한곳에서 정한다. */
public final class AopSettings {

    /** 포인트컷: 이름이 Service 로 끝나는 클래스의 public 메서드 전체 */
    public static final String SERVICE_POINTCUT = "execution(public * com.dreamcampus.backend..*Service.*(..))";

    /** 어드바이스 실행 순서. 숫자가 작을수록 바깥쪽에서 먼저 실행된다. */
    public static final int ORDER_LOGGING = 10;       // 가장 바깥: 트랜잭션 커밋까지 포함한 시간을 잰다
    public static final int ORDER_TRANSACTION = 20;   // 그 안쪽

    private AopSettings() {
    }
}