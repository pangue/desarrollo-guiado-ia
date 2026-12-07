---
name: seguridad
description: Aplicar prácticas de seguridad (OWASP Top 10) al diseñar y al escribir código que maneja entradas, autenticación o datos. Usar en el plan, en las tareas y en la verificación.
---
# Seguridad

## Reglas
- Valida todas las entradas en el servidor (tipo, largo, formato).
- Consultas SQL siempre parametrizadas; nunca concatenar.
- Escapa toda salida según su contexto (HTML, atributos, JS, URL).
- Protección CSRF en los formularios que modifican datos.
- Contraseñas con hash seguro (bcrypt o argon2), nunca en texto plano.
- Sesiones seguras: regenerar el ID al iniciar sesión; cookies HttpOnly, Secure y SameSite.
- Control de acceso verificado en el servidor en cada acción.
- Sin secretos en el código: usa variables de entorno y .env.example.
- Los mensajes de error no exponen detalles internos ni datos personales.

## Checklist
- [ ] Las entradas se validan en el servidor.
- [ ] No hay SQL concatenado.
- [ ] Las salidas están escapadas.
- [ ] Hay CSRF en los formularios que modifican datos.
- [ ] Las contraseñas tienen hash seguro.
- [ ] El control de acceso está en cada acción protegida.
- [ ] No hay secretos en el código ni en el repositorio.
- [ ] Los errores no filtran información sensible.
