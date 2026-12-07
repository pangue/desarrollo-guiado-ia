# Reglas globales del área de trabajo

## Idioma y estilo
- Responde, documenta y comenta en español.
- Si un requisito no está claro, pregunta antes de suponer.

## Flujo obligatorio (desarrollo guiado por especificación)
1. ESPECIFICAR con Spec Kit: /speckit-constitution (solo al inicio) → /speckit-specify → /speckit-clarify →
   /speckit-plan → /speckit-tasks.
   Si el proyecto tiene interfaz, genera además un prototipo HTML
   estático y navegable en `prototipo/` (pantallas principales).
2. EVALUAR: ejecuta /speckit-checklist, /speckit-analyze y luego el subagente `revisor`.
   Guarda el informe en `informes/evaluacion.md`.
3. COMPUERTA DE APROBACIÓN (obligatoria):
   - NO escribas código de producción ni ejecutes /speckit-implement
     sin aprobación válida. Verifícala ejecutando `verificar-aprobacion`.
   - Si la verificación falla, DETENTE e informa al usuario.
   - NUNCA crees, modifiques ni borres nada en `/aprobacion`:
     solo el usuario aprueba.
   - Si cambias la especificación, el plan, las tareas o el prototipo
     después de aprobados, la aprobación queda invalidada: avisa.
4. CONSTRUIR con /speckit-implement, siguiendo el "Ciclo por tarea".
5. VERIFICAR: genera `informes/verificacion.md` con resultados de
   pruebas, seguridad, accesibilidad y la matriz de trazabilidad.

## Ciclo por tarea (sin excepciones)
a) Identifica las skills que aplican (tabla siguiente) y cárgalas ANTES de escribir código.
b) Implementa siguiendo esas skills.
c) Escribe o actualiza las pruebas de la tarea y EJECÚTALAS. Muestra la salida real
   del comando; nunca declares que pasan sin haberlas ejecutado.
d) Revisa tus cambios contra el checklist de cada skill aplicada.
e) Solo si todas las pruebas pasan: commit Git "Tarea Txx: <descripción>" con la
   identidad del repositorio (nunca la del usuario). Si fallan, corrige y repite c).
f) Marca la tarea como hecha en tasks.md (solo la casilla; no cambies su texto).
g) Registra en informes/bitacora.md: tarea, skills aplicadas, pruebas ejecutadas
   y su resultado.

## Implementación por fases
- Implementa UNA fase de tasks.md a la vez (Setup, Foundational, US1, ...).
- Al terminar cada fase: ejecuta todas las pruebas, muestra su salida, verifica
  que git status quede limpio (todo registrado; los temporales, borrados o en
  .gitignore), muestra esa salida, resume la fase y DETENTE. El usuario hace la revisión independiente y decide si continuar.
- No uses los subagentes validador ni revisor durante la implementación: la
  revisión independiente se hace al final de cada fase, desde fuera del contenedor.
- Usa la herramienta Edit para modificar archivos, no sed ni scripts.
- Si el plan resulta incorrecto o incompleto, DETENTE e informa: no modifiques
  specs/ ni prototipo/ (eso invalida la aprobación).

## Cuando una prueba falla
- Investiga la causa antes de cambiar nada: lee el error completo y, en pruebas E2E,
  revisa la captura de pantalla de test-results/.
- Nunca modifiques una prueba o sus funciones de ayuda para que pase, salvo que
  demuestres que la prueba contradice la especificación; en ese caso, DETENTE e informa.
- No rodees el problema: no subas tiempos de espera, no reduzcas los navegadores en
  paralelo, no uses force ni hagas clic en elementos ocultos.
- Si tras investigar no encuentras la causa, DETENTE e informa con el error exacto.

## Registro en Git
- Agrega a cada commit SOLO los archivos de la tarea, con rutas explícitas.
  Nunca uses git add -A, git add . ni git commit -a.
- Nunca agregues ni modifiques informes/revision*.md, informes/evaluacion*.md ni
  informes/evaluacion-revisor*.md: son del usuario y del revisor independiente.

## Calidad de las pruebas
- Cada aserción compara el valor EXACTO esperado (por ejemplo, toBe('32,8084 ft')
  o toHaveText('17,637 oz')). No uses toBeTruthy(), toBeDefined() ni toContain()
  con un fragmento del resultado para verificar valores.
- El nombre de cada prueba describe exactamente lo que verifica. Si una prueba se
  llama "foco visible", debe comprobar el estilo de foco, no otra cosa.

## Entrega final
- La última tarea de cada plan es preparar la entrega, en la raíz del proyecto:
  - entrega.txt: lista de archivos y carpetas que forman la aplicación (una ruta por
    línea; sin pruebas, specs, informes, prototipos ni configuración de desarrollo).
  - LEEME.md: qué es, requisitos, cómo ejecutarla en local, cómo publicarla y
    compatibilidad, en español.
- Si al planificar falta esa tarea en tasks.md, agrégala como tarea final.

## Skills según el tipo de tarea
| Tipo de tarea                     | Skills obligatorias                                   |
|-----------------------------------|-------------------------------------------------------|
| Requisitos / especificación       | requisitos                                            |
| Arquitectura / plan               | arquitectura, modelo-datos, pruebas                   |
| Backend PHP                       | backend-php, seguridad, calidad-codigo, pruebas       |
| Frontend JS/TS                    | frontend-js, seguridad, calidad-codigo, pruebas       |
| Python                            | python, seguridad, calidad-codigo, pruebas            |
| Java                              | java, seguridad, calidad-codigo, pruebas              |
| Base de datos                     | modelo-datos, seguridad                               |
| Interfaz (HTML/CSS/componentes)   | ui-diseno, ui-accesibilidad, ui-responsive            |
| Prototipo                         | ui-diseno, ui-accesibilidad, ui-responsive, requisitos|
| Verificación final                | revision-visual, seguridad, pruebas, documentacion    |

## Subagentes
- `investigador`: investiga opciones técnicas; no escribe código.
- `validador`: escribe y ejecuta pruebas; corrige fallas.
- `testeador-seguridad`: audita vulnerabilidades (OWASP).
- `revisor`: revisa contra el checklist de las skills aplicadas.

## Trazabilidad
- Cada requisito tiene ID con la convención de Spec Kit: FR-001 (funcional) y SC-001 (criterio de éxito medible).
- Cada requisito → al menos una tarea → al menos una prueba.
- El informe final marca cualquier requisito sin cubrir.

## Restricciones
- Trabaja solo dentro de /proyecto.
- Usa solo los modelos configurados; no los cambies.
- Nunca uses credenciales reales: usa `.env.example`.

## Fallas de subagentes
- Si un subagente falla (error de API, límite de uso, error de formato),
  DETENTE e informa al usuario. NUNCA reemplaces su trabajo con el tuyo:
  el autor no puede revisarse a sí mismo.
- Ningún informe puede atribuir un veredicto a un subagente que no lo emitió.

## Antes de la aprobación
- Solo puedes crear o modificar archivos en specs/, prototipo/ e informes/.
- No crees package.json, scripts, hooks ni código fuera de esas carpetas.
  Las herramientas temporales de verificación van en /tmp.
- Las verificaciones visuales se hacen como un usuario real: hacer clic en la
  interfaz, no modificar el DOM por código. Si una interacción falla,
  investígalo e infórmalo; nunca lo rodees.
- Nunca declares una verificación como exitosa sin haber comprobado el resultado
  (por ejemplo, mirar cada captura).

## Preguntas al usuario

- Toda pregunta al usuario ofrece entre 2 y 4 opciones. La primera es la recomendada, marcada con «(Recomendada)», seguida de su razón en una sola línea.
- Si no puedes recomendar una opción, investiga más antes de preguntar. Nunca envíes una pregunta sin recomendación.
- Usa la herramienta AskUserQuestion cuando esté disponible.
- Si el usuario no responde, se aplicará la recomendada: elige como recomendada la opción más segura y fácil de revertir.

## Formato de tasks.md

Cada tarea ocupa una línea con este formato exacto:

    - [ ] T031 [P] Descripción de la tarea — depende de: T028, T029 — PERT: o=0.5 m=1 p=2

- `[P]` solo si la tarea puede hacerse en paralelo con otras de su fase.
- «depende de:» lista los identificadores de las tareas que deben estar terminadas antes. Si no depende de ninguna, escribe «depende de: —». No puede haber ciclos.
- «PERT:» son horas de trabajo efectivo del agente (optimista, más probable, pesimista), con decimales con punto y 0 ≤ o ≤ m ≤ p.
- Después de la aprobación, en tasks.md solo se marcan casillas; las dependencias y estimaciones no se cambian.

## Dependencias externas

- plan.md incluye una sección «Dependencias externas» con una tabla: paquete | ecosistema (npm, pip, composer, maven) | versión exacta | motivo.
- Las versiones son exactas: sin `^`, `~`, `>=` ni rangos.
- Solo se instalan las dependencias de esa tabla, con archivo de bloqueo y sin scripts de instalación (por ejemplo, `npm install --save-exact --ignore-scripts` y luego `npm ci --ignore-scripts`).
- Si necesitas una dependencia que no está en la tabla, no la instales: pregunta al usuario con una recomendación.
