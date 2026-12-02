package com.dreamcampus.backend.study;

import com.dreamcampus.backend.study.dto.StudyGoalResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class StudyGoalService {

    private final StudyGoalRepository repository;

    public StudyGoalResponse get(Long userId) {
        return new StudyGoalResponse(repository.findDailyGoalMinutes(userId));
    }

    public StudyGoalResponse update(Long userId, Integer dailyGoalMinutes) {
        repository.updateDailyGoalMinutes(userId, dailyGoalMinutes);
        return new StudyGoalResponse(dailyGoalMinutes);
    }
}