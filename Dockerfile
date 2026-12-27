FROM eclipse-temurin:21.0.13.1_2-jre-alpine-3.24

WORKDIR /app
COPY --chown=10001:10001 target/task-api-0.0.1-SNAPSHOT.jar app.jar

USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
