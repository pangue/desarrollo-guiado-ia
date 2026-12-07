---
name: revision-visual
description: Revisión visual automática con capturas de pantalla (Playwright) en celular, tablet y escritorio. Usar en la evaluación del prototipo y en la verificación final.
---
# Revisión visual

## Procedimiento
1. Levanta el sitio o el prototipo en el contenedor, por ejemplo:
   `python3 -m http.server 8000 --directory prototipo &`
2. Por cada pantalla, toma capturas en tres tamaños:
   `playwright screenshot --full-page --viewport-size=375,812 URL informes/capturas/<pantalla>-movil.png`
   `playwright screenshot --full-page --viewport-size=768,1024 URL informes/capturas/<pantalla>-tablet.png`
   `playwright screenshot --full-page --viewport-size=1280,800 URL informes/capturas/<pantalla>-escritorio.png`
3. Revisa cada captura contra los checklists de ui-diseno, ui-accesibilidad y ui-responsive.
4. Detén el servidor al terminar.
5. Agrega al informe una tabla: pantalla | tamaño | captura | observaciones.

## Checklist
- [ ] Capturas de todas las pantallas en los tres tamaños.
- [ ] Sin elementos cortados, superpuestos ni scroll horizontal.
- [ ] Consistencia visual con el sistema de diseño y el prototipo aprobado.
- [ ] Tabla de capturas incluida en el informe.
