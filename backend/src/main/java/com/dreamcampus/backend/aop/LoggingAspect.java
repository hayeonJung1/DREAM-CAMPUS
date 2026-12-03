package com.dreamcampus.backend.aop;

import com.dreamcampus.backend.common.exception.ApiException;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

/**
 * 서비스 메서드의 호출·완료·예외와 실행 시간을 기록하는 부가 기능(Aspect).
 * 업무 코드에는 로그 코드를 쓰지 않고, 이 클래스 한 곳에서 서비스 전체에 일괄 적용한다.
 */
@Slf4j
@Aspect
@Component
@Order(AopSettings.ORDER_LOGGING)
public class LoggingAspect {

    private static final long SLOW_THRESHOLD_MS = 500;   // 이보다 오래 걸리면 경고

    // 포인트컷: 어디에 적용할지
    @Pointcut(AopSettings.SERVICE_POINTCUT)
    public void serviceMethods() {
    }

    // 어드바이스: 무엇을 할지 (@Around = 메서드 실행 전체를 감싼다)
    @Around("serviceMethods()")
    public Object logServiceCall(ProceedingJoinPoint joinPoint) throws Throwable {
        String method = joinPoint.getSignature().getDeclaringType().getSimpleName()
                + "." + joinPoint.getSignature().getName();
        long start = System.nanoTime();

        log.debug("호출 {}({})", method, summarize(joinPoint.getArgs()));

        try {
            Object result = joinPoint.proceed();   // 실제 서비스 메서드 실행

            long elapsed = elapsedMillis(start);
            if (elapsed >= SLOW_THRESHOLD_MS) {
                log.warn("느린 호출 {} ({}ms)", method, elapsed);
            } else {
                log.debug("완료 {} ({}ms)", method, elapsed);
            }
            return result;

        } catch (Throwable e) {
            long elapsed = elapsedMillis(start);
            if (e instanceof ApiException apiException) {
                // 우리가 일부러 던진 업무 예외 (404, 409 등): 흔한 일이라 INFO 한 줄
                log.info("업무 예외 {} → {} {} ({}ms)", method, apiException.getStatus().value(),
                        apiException.getMessage(), elapsed);
            } else {
                // 예상하지 못한 예외: 스택 트레이스는 GlobalExceptionHandler 가 남기므로 한 줄만
                log.warn("예상 밖 예외 {} → {}: {} ({}ms)", method, e.getClass().getSimpleName(),
                        e.getMessage(), elapsed);
            }
            throw e;   // 삼키지 않고 그대로 던져서 GlobalExceptionHandler 가 응답으로 바꾸게 한다
        }
    }

    // 인자 요약: 숫자·날짜는 값을, 나머지(DTO, 문자열 등)는 타입 이름만 보여준다.
    // 비밀번호나 개인 메모가 로그에 남지 않게 하려는 것이다.
    private String summarize(Object[] args) {
        return Arrays.stream(args)
                .map(arg -> {
                    if (arg == null) return "null";
                    if (arg instanceof Long || arg instanceof Integer || arg instanceof Boolean || arg instanceof LocalDate) {
                        return String.valueOf(arg);
                    }
                    return arg.getClass().getSimpleName();
                })
                .collect(Collectors.joining(", "));
    }

    private long elapsedMillis(long startNanos) {
        return TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - startNanos);
    }
}