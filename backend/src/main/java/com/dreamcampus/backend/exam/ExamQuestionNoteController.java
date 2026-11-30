package com.dreamcampus.backend.exam;

import com.dreamcampus.backend.common.ApiResponse;
import com.dreamcampus.backend.common.CurrentUser;
import com.dreamcampus.backend.common.exception.ApiException;
import com.dreamcampus.backend.exam.dto.QuestionNoteRequest;
import com.dreamcampus.backend.exam.dto.QuestionNoteResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exams")
@RequiredArgsConstructor
public class ExamQuestionNoteController {

    private final CurrentUser currentUser;
    private final ExamQuestionNoteService noteService;

    @GetMapping("/notes")
    public ApiResponse<List<QuestionNoteResponse>> getMyNotes(HttpServletRequest request) {
        return ApiResponse.ok("오답노트 조회 성공", noteService.getMyNotes(getUserId(request)));
    }

    @GetMapping("/notes/bookmarks")
    public ApiResponse<List<QuestionNoteResponse>> getMyBookmarks(HttpServletRequest request) {
        return ApiResponse.ok("북마크 조회 성공", noteService.getMyBookmarks(getUserId(request)));
    }

    @DeleteMapping("/notes/{noteId}")
    public ApiResponse<Void> deleteNote(@PathVariable Long noteId, HttpServletRequest request) {
        noteService.delete(getUserId(request), noteId);
        return ApiResponse.ok("오답노트 삭제 성공", null);
    }

    @GetMapping("/{examSubjectId}/questions/{questionNumber}/note")
    public ApiResponse<QuestionNoteResponse> getNote(
            @PathVariable Long examSubjectId,
            @PathVariable Integer questionNumber,
            HttpServletRequest request
    ) {
        QuestionNoteResponse response = noteService.getNote(getUserId(request), examSubjectId, questionNumber);
        return ApiResponse.ok("문항 오답노트 조회 성공", response);
    }

    @PutMapping("/{examSubjectId}/questions/{questionNumber}/note")
    public ApiResponse<QuestionNoteResponse> saveNote(
            @PathVariable Long examSubjectId,
            @PathVariable Integer questionNumber,
            @Valid @RequestBody QuestionNoteRequest request,
            HttpServletRequest servletRequest
    ) {
        QuestionNoteResponse response =
                noteService.save(getUserId(servletRequest), examSubjectId, questionNumber, request);
        return ApiResponse.ok("오답노트 저장 성공", response);
    }

    // 로그인한 회원의 번호. 로그인하지 않았으면 401 (4단계에서 필터로 옮길 예정)
    private Long getUserId(HttpServletRequest request) {
        return currentUser.getId(request)
                .orElseThrow(() -> ApiException.unauthorized("로그인이 필요합니다."));
    }
}