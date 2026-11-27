FROM node:22-alpine AS frontend
WORKDIR /ui
COPY ui/package.json ./
RUN npm install
COPY ui/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /app
COPY pom.xml .
COPY src/ src/
COPY --from=frontend /ui/dist/ src/main/resources/static/
RUN mvn -B package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=backend /app/target/placement-1.0.0.jar app.jar
CMD ["java", "-jar", "app.jar"]
