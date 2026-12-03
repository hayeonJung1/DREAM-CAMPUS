package com.dreamcampus.backend.aop;

import org.springframework.aop.Advisor;
import org.springframework.aop.aspectj.AspectJExpressionPointcut;
import org.springframework.aop.support.DefaultPointcutAdvisor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.TransactionManager;
import org.springframework.transaction.interceptor.NameMatchTransactionAttributeSource;
import org.springframework.transaction.interceptor.RollbackRuleAttribute;
import org.springframework.transaction.interceptor.RuleBasedTransactionAttribute;
import org.springframework.transaction.interceptor.TransactionInterceptor;

import java.util.List;

/**
 * 트랜잭션 부가 기능(어드바이스)을 서비스 계층 전체에 일괄 적용한다.
 * 서비스 메서드에 @Transactional 을 붙이지 않고, 메서드 이름 규칙(ServiceMethodRules)으로 정한다.
 */
@Configuration
public class TransactionAdviceConfig {

    // 포인트컷: 이름이 Service 로 끝나는 클래스의 public 메서드 전체
    private static final String SERVICE_POINTCUT = "execution(public * com.dreamcampus.backend..*Service.*(..))";

    // 어드바이저 = 포인트컷(어디에) + 어드바이스(무엇을)
    @Bean
    public Advisor transactionAdvisor(TransactionManager transactionManager) {
        AspectJExpressionPointcut pointcut = new AspectJExpressionPointcut();
        pointcut.setExpression(SERVICE_POINTCUT);

        // 어드바이스: 트랜잭션 시작 → 정상 종료하면 커밋, 예외가 나면 롤백
        TransactionInterceptor advice = new TransactionInterceptor(transactionManager, attributeSource());
        return new DefaultPointcutAdvisor(pointcut, advice);
    }

    // 메서드 이름 규칙 → 트랜잭션 속성 (테스트에서도 쓰려고 static 으로 분리)
    public static NameMatchTransactionAttributeSource attributeSource() {
        NameMatchTransactionAttributeSource source = new NameMatchTransactionAttributeSource();
        RuleBasedTransactionAttribute readOnly = attribute(true);
        RuleBasedTransactionAttribute write = attribute(false);

        ServiceMethodRules.READ_ONLY.forEach(name -> source.addTransactionalMethod(name, readOnly));
        ServiceMethodRules.WRITE.forEach(name -> source.addTransactionalMethod(name, write));
        return source;
    }

    private static RuleBasedTransactionAttribute attribute(boolean readOnly) {
        RuleBasedTransactionAttribute attribute = new RuleBasedTransactionAttribute();
        attribute.setReadOnly(readOnly);
        // 모든 예외에서 롤백한다. (기본값은 RuntimeException 과 Error 만 롤백)
        attribute.setRollbackRules(List.of(new RollbackRuleAttribute(Exception.class)));
        return attribute;
    }
}