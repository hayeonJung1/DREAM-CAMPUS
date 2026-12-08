USE dream_campus;

-- 오답노트(문항별 메모·북마크) 테이블
-- ExamQuestionNote 엔티티와 컬럼이 일치해야 합니다 (ddl-auto=validate).
CREATE TABLE IF NOT EXISTS exam_question_notes (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    exam_subject_id BIGINT NOT NULL,
    question_number INT NOT NULL,
    content_html LONGTEXT NOT NULL,
    is_bookmarked TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_note_user_subject_question (user_id, exam_subject_id, question_number),
    KEY idx_note_user_bookmark (user_id, is_bookmarked),
    CONSTRAINT fk_note_user
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_note_subject
        FOREIGN KEY (exam_subject_id) REFERENCES exam_subjects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;