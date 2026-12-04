
# 1단계: Gradle로 Spring Boot 애플리케이션 빌드
FROM eclipse-temurin:21-jdk AS build

WORKDIR /app

# 백엔드 프로젝트 전체 복사
COPY . .

# Gradle 실행 권한 부여 및 JAR 생성
RUN chmod +x gradlew
RUN ./gradlew clean bootJar -x test

# 2단계: 실제 서버 실행 환경
FROM eclipse-temurin:21-jre

WORKDIR /app

# 빌드된 JAR 파일 복사
COPY --from=build /app/build/libs/backend-0.0.1-SNAPSHOT.jar app.jar

# Render가 할당하는 포트 사용
EXPOSE 8080

# Spring Boot 서버 실행
ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8080} -jar app.jar"]
