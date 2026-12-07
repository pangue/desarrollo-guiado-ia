---
name: backend-php
description: Desarrollo backend en PHP 8.x (MVC, PDO, Composer, PHPUnit). Usar en toda tarea que escriba código PHP.
---
# Backend PHP

## Reglas
- `declare(strict_types=1);` en cada archivo; tipa parámetros y retornos.
- Estructura MVC: controladores delgados, lógica en servicios, datos en repositorios.
- Base de datos solo con PDO y consultas preparadas (ERRMODE_EXCEPTION).
- Autoload y dependencias con Composer (PSR-4); estilo PSR-12.
- Salida HTML escapada con htmlspecialchars(..., ENT_QUOTES, 'UTF-8').
- Contraseñas con password_hash() y password_verify().
- Configuración desde .env; nada de credenciales en el código.
- Pruebas con PHPUnit.

## Checklist
- [ ] strict_types y tipado presentes.
- [ ] Sin SQL fuera de PDO preparado.
- [ ] Salida HTML escapada.
- [ ] Composer y autoload PSR-4 configurados.
- [ ] Pruebas PHPUnit para la lógica de la tarea.
