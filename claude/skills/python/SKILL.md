---
name: python
description: Desarrollo en Python 3 (Django, FastAPI, scripts) con uv, tipado y Ruff. Usar en toda tarea que escriba código Python.
---
# Python

## Reglas
- Entorno y dependencias con uv (pyproject.toml); nunca instalar global.
- Type hints en funciones públicas; validación de datos con Pydantic o forms.
- Estilo y linter con Ruff; sigue PEP 8.
- Django: usa el ORM (nunca SQL crudo concatenado), CSRF activo, settings por entorno.
- FastAPI: modelos Pydantic para entrada y salida, dependencias inyectadas.
- Manejo explícito de excepciones; logging en vez de print.
- Pruebas con pytest.

## Checklist
- [ ] Dependencias declaradas en pyproject.toml.
- [ ] Type hints en funciones públicas.
- [ ] Ruff sin errores.
- [ ] Sin SQL crudo concatenado.
- [ ] Pruebas pytest para la lógica de la tarea.
