
FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

COPY backend/pom.xml .
COPY backend/src ./src

RUN mvn -DskipTests package

# Converter o certificado da Aiven para truststore Java
COPY banco/ca.pem /tmp/ca.pem

RUN keytool -importcert -noprompt -trustcacerts \
    -alias aiven-ca \
    -file /tmp/ca.pem \
    -keystore /app/aiven-truststore.p12 \
    -storetype PKCS12 \
    -storepass changeit

FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar
COPY --from=build /app/aiven-truststore.p12 /app/aiven-truststore.p12

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
