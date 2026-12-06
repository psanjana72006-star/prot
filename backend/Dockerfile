# ---------------------------------------------------------------
# How Render (or any Docker host) builds and runs the Java backend.
# Stage 1 compiles the app with Maven; stage 2 runs just the .jar
# on a small Java runtime, which keeps the final image light.
# ---------------------------------------------------------------

# ---- Stage 1: build ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
# Download dependencies first (cached between builds if pom.xml didn't change)
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
# Tests run in GitHub Actions (see .github/workflows/ci.yml), so skip them here
RUN mvn -B -q package -DskipTests

# ---- Stage 2: run ----
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/portfolio-backend-1.0.0.jar app.jar
# Use at most 75% of the container's memory (Render free = 512 MB)
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+UseSerialGC"
EXPOSE 8080
# Render sets $PORT; application.properties reads it (server.port=${PORT:8080})
ENTRYPOINT ["java", "-jar", "app.jar"]
