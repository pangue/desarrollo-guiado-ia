---
name: java
description: Desarrollo en Java (17+/25) con Maven o Gradle, arquitectura en capas y JUnit. Usar en toda tarea que escriba código Java.
---
# Java

## Reglas
- Proyecto Maven o Gradle con el wrapper incluido (mvnw / gradlew).
- Paquetes por capa o por funcionalidad, de forma consistente.
- Usa records para datos inmutables y Optional en lugar de devolver null.
- Base de datos con PreparedStatement, JPA o JDBC parametrizado; nunca SQL concatenado.
- Cierra recursos con try-with-resources.
- Excepciones específicas; no captures Exception genérica sin motivo.
- Spring Boot solo si el plan lo define.
- Pruebas con JUnit 5.

## Checklist
- [ ] Wrapper de Maven o Gradle incluido.
- [ ] Sin SQL concatenado.
- [ ] Recursos cerrados con try-with-resources.
- [ ] Sin null devueltos donde corresponde Optional.
- [ ] Pruebas JUnit 5 para la lógica de la tarea.
