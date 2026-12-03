package com.dreamcampus.backend.aop;

import com.dreamcampus.backend.study.StudySubjectService;
import com.dreamcampus.backend.university.UniversityService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.config.BeanDefinition;
import org.springframework.context.annotation.ClassPathScanningCandidateComponentProvider;
import org.springframework.core.type.filter.AnnotationTypeFilter;
import org.springframework.stereotype.Service;
import org.springframework.transaction.interceptor.NameMatchTransactionAttributeSource;
import org.springframework.transaction.interceptor.TransactionAttribute;
import org.springframework.util.PatternMatchUtils;

import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ServiceMethodNamingTest {

    @Test
    void 모든_서비스의_public_메서드는_이름_규칙을_따른다() throws ClassNotFoundException {
        ClassPathScanningCandidateComponentProvider scanner = new ClassPathScanningCandidateComponentProvider(false);
        scanner.addIncludeFilter(new AnnotationTypeFilter(Service.class));

        List<String> violations = new ArrayList<>();
        for (BeanDefinition definition : scanner.findCandidateComponents("com.dreamcampus.backend")) {
            Class<?> type = Class.forName(definition.getBeanClassName());
            for (Method method : type.getDeclaredMethods()) {
                if (!Modifier.isPublic(method.getModifiers()) || method.isSynthetic()) {
                    continue;
                }
                boolean matched = Stream.concat(ServiceMethodRules.READ_ONLY.stream(), ServiceMethodRules.WRITE.stream())
                        .anyMatch(pattern -> PatternMatchUtils.simpleMatch(pattern, method.getName()));
                if (!matched) {
                    violations.add(type.getSimpleName() + "." + method.getName());
                }
            }
        }
        assertTrue(violations.isEmpty(), "이름 규칙에 맞지 않는 서비스 메서드가 있어요: " + violations);
    }

    @Test
    void 없으면_만드는_메서드는_get_규칙이_아니라_쓰기_트랜잭션이다() {
        NameMatchTransactionAttributeSource source = TransactionAdviceConfig.attributeSource();
        TransactionAttribute attribute = source.getTransactionAttribute(
                methodOf(StudySubjectService.class, "getOrCreateMySubjects"), StudySubjectService.class);

        assertNotNull(attribute);
        assertFalse(attribute.isReadOnly());
    }

    @Test
    void 조회_메서드는_읽기_전용_트랜잭션이다() {
        NameMatchTransactionAttributeSource source = TransactionAdviceConfig.attributeSource();
        TransactionAttribute attribute = source.getTransactionAttribute(
                methodOf(UniversityService.class, "getDetail"), UniversityService.class);

        assertNotNull(attribute);
        assertTrue(attribute.isReadOnly());
    }

    private Method methodOf(Class<?> type, String name) {
        return Arrays.stream(type.getDeclaredMethods())
                .filter(method -> method.getName().equals(name))
                .findFirst()
                .orElseThrow(() -> new AssertionError(type.getSimpleName() + "." + name + " 메서드가 없어요"));
    }
}