---
name: modelo-datos
description: Diseñar y revisar el modelo de datos (entidades, relaciones, restricciones, migraciones). Usar al planificar y en tareas de base de datos.
---
# Modelo de datos

## Reglas
- Normaliza hasta la 3FN, salvo una razón justificada.
- Cada tabla tiene clave primaria; las relaciones usan claves foráneas.
- Define restricciones: NOT NULL, UNIQUE, CHECK y valores por defecto.
- Crea índices para las columnas de búsqueda y de unión.
- Los cambios de esquema se hacen con migraciones versionadas.
- Incluye datos de prueba (seed) separados de los de producción.
- Fechas en UTC; dinero en tipos decimales, nunca en float.

## Checklist
- [ ] Todas las tablas tienen clave primaria.
- [ ] Las relaciones tienen claves foráneas con la acción definida (ON DELETE).
- [ ] Las restricciones de integridad están definidas.
- [ ] Hay índices en las columnas de búsqueda y unión.
- [ ] Existen migraciones y datos de prueba.
- [ ] No hay float para dinero ni fechas sin zona horaria.
