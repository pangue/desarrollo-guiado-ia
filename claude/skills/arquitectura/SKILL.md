---
name: arquitectura
description: Diseñar y revisar la arquitectura del sistema (capas, componentes, dependencias, flujo de datos). Usar al planificar y al evaluar el plan.
---
# Arquitectura

## Reglas
- Separa las responsabilidades en capas (presentación, lógica, datos).
- Cada componente tiene una responsabilidad clara.
- Justifica cada dependencia externa: evita las innecesarias.
- Define la estructura de carpetas antes de programar.
- Configuración por variables de entorno, nunca escrita en el código.
- Diseña pensando en las pruebas (dependencias inyectables).

## Checklist
- [ ] Las capas y sus responsabilidades están definidas.
- [ ] La estructura de carpetas está definida y se respeta.
- [ ] Cada dependencia externa está justificada.
- [ ] La configuración está separada del código (.env.example).
- [ ] El flujo de datos principal está descrito.
- [ ] Las decisiones importantes tienen su justificación registrada.
