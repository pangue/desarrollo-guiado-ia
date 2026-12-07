---
name: ui-responsive
description: Diseño adaptable a celular, tablet y escritorio (mobile first). Usar en el prototipo y en toda tarea de interfaz.
---
# Responsive

## Reglas
- Mobile first: estilos base para celular y media queries con min-width.
- Puntos de quiebre de referencia: 576, 768, 992 y 1200 px.
- Layouts con Flexbox y Grid; evita anchos fijos en px para los contenedores.
- Meta viewport presente: width=device-width, initial-scale=1.
- Sin scroll horizontal en ningún tamaño.
- Áreas táctiles de al menos 44x44 px; texto base de al menos 16 px.
- Imágenes fluidas (max-width: 100%) y tablas con desplazamiento propio si son anchas.

## Checklist
- [ ] Meta viewport presente.
- [ ] Sin scroll horizontal en 375, 768 y 1280 px.
- [ ] Áreas táctiles de al menos 44x44 px.
- [ ] Texto legible en celular (16 px o más).
- [ ] Imágenes y tablas se adaptan.
