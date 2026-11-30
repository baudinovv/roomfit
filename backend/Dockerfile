# syntax=docker/dockerfile:1

# ---- Build ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml .
COPY src ./src
# The cache mount keeps downloaded dependencies between builds.
RUN --mount=type=cache,target=/root/.m2 mvn -B -q package -DskipTests \
    && cp target/roomfit-backend-*.jar app.jar

# ---- Run ----
FROM eclipse-temurin:21-jre
WORKDIR /app

RUN groupadd --system roomfit && useradd --system --gid roomfit --home /app roomfit \
    && mkdir -p /app/uploads /app/data && chown -R roomfit:roomfit /app

COPY --from=build --chown=roomfit:roomfit /build/app.jar app.jar
USER roomfit

ENV JAVA_OPTS="-XX:MaxRAMPercentage=75" \
    ROOMFIT_DEV_MODE=false

EXPOSE 8080
# Photos are stored in /app/uploads, the H2 file DB (if used) in /app/data.
VOLUME ["/app/uploads", "/app/data"]

ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
