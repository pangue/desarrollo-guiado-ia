---
name: frontend-js
description: Desarrollo frontend con JavaScript moderno y TypeScript (módulos, DOM, fetch, Vite). Usar en toda tarea de JS/TS del lado del cliente.
---
# Frontend JS/TS

## Reglas
- JavaScript ES2022+ con módulos; TypeScript en modo strict si el proyecto lo usa.
- Sin jQuery ni librerías innecesarias; prefiere APIs nativas del navegador.
- Nunca insertar HTML con innerHTML a partir de datos del usuario: usa textContent.
- Peticiones con fetch, manejo de errores y estados de carga.
- Separa la lógica de la manipulación del DOM.
- ESLint y Prettier; pruebas con Vitest o Jest.

## Checklist
- [ ] Sin innerHTML con datos del usuario.
- [ ] Errores de red y estados de carga manejados.
- [ ] Lógica separada del DOM y testeable.
- [ ] ESLint sin errores.
- [ ] Pruebas para la lógica de la tarea.
