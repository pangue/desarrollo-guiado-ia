# desarrollo-guiado-ia

Sistema de desarrollo de software **guiado por especificaciones y asistido por IA**, con aprobación humana obligatoria y revisión independiente. Usa [Claude Code](https://code.claude.com) dentro de un contenedor aislado, con modelos **gratuitos** de [OpenRouter](https://openrouter.ai), y [Spec Kit](https://github.com/github/spec-kit) para pasar de la idea a la especificación, al plan y a las tareas.

La idea central: **el modelo propone, el humano aprueba y otro modelo revisa**. Las reglas importantes no dependen de que el modelo "obedezca": un hook las hace cumplir antes de cada acción.

## Cómo funciona

~~~
IDEA.md ──► Spec Kit (spec, plan, tareas) ──► evaluación ──► aprobar (huella)
   ──► implementación por fases ──► revisar-codigo (revisor independiente)
   ──► etiqueta de versión ──► entregar (paquete limpio, listo para desplegar)
~~~

1. **Idea**: describes el proyecto en `IDEA.md` (objetivo, usuarios, funcionalidades, restricciones, fuera del alcance).
2. **Plan**: el agente genera especificación, plan y tareas con Spec Kit. Los requisitos usan identificadores `FR-001` (funcionales) y `SC-001` (criterios de éxito medibles).
3. **Revisión del plan**: `revisar` le pide a un modelo distinto que evalúe el plan y entregue un veredicto.
4. **Aprobación**: `aprobar` la ejecutas tú, fuera del contenedor. Guarda una huella (hash) de `specs/` y `prototipo/`; desde ese momento el plan queda congelado.
5. **Implementación**: el agente trabaja tarea por tarea, con pruebas, un commit por tarea y el árbol de Git limpio al cerrar cada fase.
6. **Revisión del código**: `revisar-codigo` contrasta el código con los requisitos, contratos, seguridad, accesibilidad (WCAG 2.2 AA) y calidad de las pruebas.
7. **Entrega**: `entregar` arma, desde una etiqueta de Git, una carpeta y un `.zip` solo con lo necesario para desplegar.

## Requisitos

- Linux con **Podman** en modo sin root (probado en Fedora 44).
- `git`, `python3` y `curl`.
- Una cuenta en OpenRouter y una clave de API (los modelos gratuitos no tienen costo, pero sí una cuota diaria).
- Unos 6 GB libres para la imagen del contenedor (incluye Node, PHP, Python, Java y Chromium para Playwright).

## Instalación

~~~bash
git clone https://github.com/pangue/desarrollo-guiado-ia.git
cd desarrollo-guiado-ia
./instalar.sh
~~~

El instalador:

- crea `~/workspace-ia/` (`proyectos/`, `aprobaciones/`, `entregas/`, `config/`);
- copia las reglas, skills, agentes y el hook de Claude Code (si ya existía una configuración, la respalda primero);
- te pide la clave de OpenRouter **sin mostrarla** y la guarda solo en `~/workspace-ia/config/openrouter.env` con permisos 600;
- instala los comandos en `~/.local/bin`;
- construye la imagen `agente-dev`.

Puedes volver a ejecutarlo para actualizar: no vuelve a pedir la clave si ya existe. Con `--sin-imagen` omite la construcción de la imagen.

## Comandos

| Comando | Qué hace |
|---|---|
| `nuevo-proyecto <nombre>` | Crea el proyecto con Git, Spec Kit y una plantilla de `IDEA.md`. |
| `agente <proyecto>` | Abre Claude Code en el contenedor, con el proyecto montado en `/proyecto`. Antes verifica que los modelos configurados sigan disponibles. |
| `agente <proyecto> <comando>` | Ejecuta un comando dentro del contenedor del proyecto. |
| `revisar <proyecto>` | Revisión independiente del plan (modo A). |
| `aprobar <proyecto>` | Aprueba y congela el plan. Solo lo ejecuta el humano. |
| `revisar-codigo <proyecto>` | Revisión independiente del código (modo B). |
| `entregar <proyecto> <versión>` | Genera el paquete de entrega desde la etiqueta indicada. |
| `verificar-modelos` | Revisión rápida: avisa si algún modelo configurado dejó de existir en OpenRouter. |
| `actualizar-modelos` | Quita modelos desaparecidos y calibra candidatos nuevos como revisores. Se ejecuta a mano. |

## Reglas que se hacen cumplir

El archivo `claude/CLAUDE.md` contiene las reglas de trabajo del agente. Las críticas, además, las impone el hook `claude/hooks/reglas.py` (tipo `PreToolUse`), que bloquea la acción y le explica el motivo al agente:

- `git add -A`, `git add .` y `git commit -a` están prohibidos: cada commit lleva rutas explícitas.
- Los informes de revisión, evaluación y verificación manual (`informes/revision*`, `evaluacion*`, `verificacion-manual*`) no los puede crear, editar, mover ni registrar el agente.
- Con el plan aprobado, `specs/` y `prototipo/` quedan congelados. La única excepción es marcar casillas de `tasks.md` con la herramienta Edit.

## Revisores calibrados

Un revisor solo es útil si detecta errores reales y no inventa problemas. Por eso `actualizar-modelos` somete a cada modelo candidato a dos exámenes (en `examenes/`):

- **prueba-revisor**: código con errores sembrados que el revisor debe encontrar y rechazar.
- **prueba-revisor-control**: el mismo código, limpio, que el revisor debe aprobar.

Solo los modelos que aprueban ambos exámenes quedan marcados como calibrados en `config/modelos-revisor.txt`. Los modelos gratuitos de OpenRouter cambian con frecuencia; conviene ejecutar `actualizar-modelos` de vez en cuando.

## Estructura del repositorio

~~~
bin/        comandos del equipo (agente, aprobar, revisar, entregar, ...)
claude/     configuración de Claude Code: CLAUDE.md, settings, agentes, skills, hook
config/     lista inicial de revisores y ejemplo de openrouter.env (sin clave)
examenes/   proyectos para calibrar revisores
imagen/     Containerfile de la imagen agente-dev
extras/     piezas opcionales (panel de servicios para KDE, lanzador de Open WebUI)
~~~

## Extras opcionales

`extras/` contiene herramientas que el autor usa pero que no son necesarias: un panel gráfico (PyQt) para iniciar y detener servicios y lanzar `actualizar-modelos` con un botón, y un lanzador de Open WebUI, donde puede vivir el modelo "Arquitecto" que ayuda a redactar el `IDEA.md`. El instalador no los toca; revísalos y adáptalos a tu equipo.

## Seguridad

- La clave de OpenRouter nunca va en el repositorio; `.gitignore` excluye `openrouter.env`.
- El agente trabaja en un contenedor sin root, con acceso solo a la carpeta del proyecto y con la aprobación montada como solo lectura.
- `settings.json` pide confirmación para comandos de red e instalaciones (`curl`, `wget`, `npm install`, ...).

## Limitaciones conocidas

- La interfaz de Claude Code está en inglés; las respuestas del agente y los documentos se generan en español.
- El modo automático de permisos de Claude Code no funciona a través de OpenRouter; se usa `acceptEdits`.
- Claude Code muestra un aviso `unrecognized_model` con los modelos de OpenRouter; es solo informativo.
- Los modelos gratuitos pueden saturarse o desaparecer sin aviso.
- Si el revisor y el autor son de la misma familia de modelos, la revisión es menos independiente: queda registrado como riesgo.

## Licencia

[MIT](LICENSE) © 2026 José Emilio Ríos Saavedra
