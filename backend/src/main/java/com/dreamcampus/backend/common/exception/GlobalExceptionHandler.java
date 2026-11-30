package com.dreamcampus.backend.common.exception;

import com.dreamcampus.backend.common.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    // 우리가 일부러 던진 에러 (404, 409 등)
    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ApiResponse<Void>> handleApi(ApiException e) {
        return ResponseEntity.status(e.getStatus()).body(ApiResponse.fail(e.getMessage()));
    }

    // 입력값 검증 실패 (@Valid)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidation(MethodArgumentNotValidException e) {
        String message = e.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(error -> error.getDefaultMessage())
                .orElse("잘못된 요청입니다.");
        return ResponseEntity.badRequest().body(ApiResponse.fail(message));
    }

    // JSON 형식이 깨졌거나 본문이 없을 때
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnreadable(HttpMessageNotReadableException e) {
        return ResponseEntity.badRequest().body(ApiResponse.fail("요청 형식이 올바르지 않습니다."));
    }

    // DB의 유니크 규칙 등에 걸린 경우 (동시에 같은 요청이 두 번 들어왔을 때 등)
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiResponse<Void>> handleDataIntegrity(DataIntegrityViolationException e) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(ApiResponse.fail("이미 처리됐거나 중복된 요청이에요. 잠시 후 다시 시도해 주세요."));
    }

    // 요청 값의 형식이 맞지 않을 때 (예: ?date=abc)
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Void>> handleTypeMismatch(MethodArgumentTypeMismatchException e) {
        return ResponseEntity.badRequest()
                .body(ApiResponse.fail("요청 값의 형식이 올바르지 않아요. 날짜는 2026-11-23 형식으로 보내 주세요."));
    }

    // 위에서 처리하지 않은 모든 예외의 마지막 안전망
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleUnexpected(Exception e) {
        // 없는 주소(404), 허용되지 않는 요청 방식(405) 같은 스프링 MVC 예외는 상태 코드가 이미 정해져 있어서 그대로 쓴다
        if (e instanceof ErrorResponse errorResponse) {
            HttpStatusCode status = errorResponse.getStatusCode();
            return ResponseEntity.status(status).body(ApiResponse.fail(messageOf(status)));
        }

        // 진짜 예상 못 한 오류: 원인은 서버 로그에만 남기고, 사용자에게는 내부 내용을 알리지 않는다
        log.error("처리되지 않은 예외가 발생했습니다.", e);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.fail("서버에서 문제가 발생했어요. 잠시 후 다시 시도해 주세요."));
    }

    private String messageOf(HttpStatusCode status) {
        return switch (status.value()) {
            case 400 -> "잘못된 요청이에요.";
            case 404 -> "요청한 주소를 찾을 수 없어요.";
            case 405 -> "허용되지 않는 요청 방식이에요.";
            case 415 -> "지원하지 않는 요청 형식이에요.";
            default -> "요청을 처리할 수 없어요.";
        };
    }
}