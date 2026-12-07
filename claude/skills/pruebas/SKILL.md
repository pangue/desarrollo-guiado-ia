---
name: pruebas
description: Definir la estrategia de pruebas y escribir pruebas por requisito. Usar al planificar, en cada tarea y en la verificación final.
---
# Pruebas

## Reglas
- Cada requisito tiene al menos una prueba que lo verifica.
- Prueba los casos normales, los casos borde y los errores.
- Pruebas unitarias para la lógica; de integración para los flujos principales.
- Las pruebas son independientes entre sí y repetibles.
- Usa el framework estándar del stack (PHPUnit, Vitest/Jest, pytest, JUnit).
- Nombra cada prueba según lo que verifica.

## Checklist
- [ ] Cada requisito de la tarea tiene prueba.
- [ ] Hay casos borde y casos de error.
- [ ] Todas las pruebas pasan.
- [ ] Las pruebas no dependen del orden ni de datos externos.
- [ ] La matriz requisito → prueba está actualizada.
