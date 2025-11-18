# syntax=docker/dockerfile:1

##############################
# Stage 1: Frontend build   #
##############################
FROM node:20-alpine AS frontend-build

WORKDIR /app/frontend

# Install dependencies separately for better caching
COPY urban_operations_cc_Frontend/package*.json ./
RUN npm ci

# Copy the rest of the frontend source and build it
COPY urban_operations_cc_Frontend/ ./

# Build-time env for Vite (used at compile time, not runtime)
ENV VITE_API_BASE_URL=/api
ENV VITE_JWT_STORAGE_KEY=auth_token

RUN npm run build

##############################
# Stage 2: Backend build    #
##############################
FROM maven:3.9-eclipse-temurin-17 AS backend-build

WORKDIR /app/backend

# Copy Maven descriptor and pre-fetch dependencies
COPY urban_operations_cc/pom.xml ./
RUN mvn -B -DskipTests dependency:go-offline

# Copy backend source
COPY urban_operations_cc/ ./

# Ensure static resources directory exists and copy frontend build into it
RUN mkdir -p src/main/resources/static
COPY --from=frontend-build /app/frontend/dist/ src/main/resources/static/

# Build the Spring Boot fat JAR (skip tests as requested)
RUN mvn -B -DskipTests package

##############################
# Stage 3: Runtime image    #
##############################
FROM eclipse-temurin:17-jre

WORKDIR /app

# Copy the built JAR from the backend build stage
# Adjust the JAR path if the artifact name/version changes
COPY --from=backend-build /app/backend/target/backend-1.0.0.jar /app/app.jar

# Default Spring Boot port
ENV SERVER_PORT=8080
EXPOSE 8080

# Environment variables for DB and JWT (override these when running the container)
# NOTE: These are defaults; override them with secure values at runtime.
ENV DB_URL="jdbc:mysql://mysql-database-<your-host>.j.aivencloud.com:18333/defaultdb?ssl-mode=REQUIRED"
ENV DB_USERNAME="{{DB_USERNAME}}"
ENV DB_PASSWORD="{{DB_PASSWORD}}"
ENV JWT_ISSUER=uocc
ENV JWT_SECRET=uocc-secret-key-please-change-in-production-min-256-bits
ENV JWT_EXP_MINUTES=60

# Run the Spring Boot application
ENTRYPOINT ["java","-jar","/app/app.jar"]
