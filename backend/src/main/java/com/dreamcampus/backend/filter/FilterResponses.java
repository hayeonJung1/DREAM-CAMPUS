package com.dreamcampus.backend.filter;

import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;

/** 필터에서 오류 응답을 직접 쓴다. 컨트롤러의 {success, message, data} 형식과 똑같은 모양이다. */
final class FilterResponses {

    private FilterResponses() {
    }

    static void writeError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.getWriter().write("{\"success\":false,\"message\":\"" + escape(message) + "\",\"data\":null}");
    }

    private static String escape(String text) {
        return text.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "\\r");
    }
}