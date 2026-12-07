#!/usr/bin/env python3
"""Hook PreToolUse de desarrollo-guiado-ia.

Hace cumplir reglas del flujo aunque el modelo no las obedezca. Si una acción
viola una regla, termina con código 2: Claude Code la bloquea y le muestra el
motivo al agente.
"""
import json, os, re, sys
from pathlib import PurePosixPath

PROYECTO = os.environ.get("REGLAS_PROYECTO", "/proyecto")
APROBACION = os.environ.get("REGLAS_APROBACION", "/aprobacion/aprobado.txt")
INFORMES = r"informes/(revision|evaluacion|verificacion-manual|decisiones|tiempos)"
PROTEGIDO = re.compile(r"(^|/)" + INFORMES + r"[^/]*$")
PLAN = re.compile(r"(^|/)(specs|prototipo)/")
TAREAS = re.compile(r"(^|/)specs/[^/]+/tasks\.md$")
ESCRITURA = re.compile(r"\bsed\s+(-[a-zA-Z]*i|--in-place)|\btee\b|\bmv\b|\bcp\b|\brm\b|\btruncate\b|\bgit\s+add\b")


def bloquear(motivo):
    print(f"BLOQUEADO por las reglas del proyecto: {motivo}", file=sys.stderr)
    sys.exit(2)


def relativa(ruta):
    p = PurePosixPath(ruta)
    if p.is_absolute():
        try:
            return str(p.relative_to(PROYECTO))
        except ValueError:
            return str(p)
    return str(p)


def toca(cmd, patron):
    """True si el comando escribe en rutas que cumplen el patrón."""
    destinos = re.findall(r">{1,2}\s*['\"]?([^\s'\";&|]+)", cmd)
    if any(re.search(patron, d) for d in destinos):
        return True
    return bool(ESCRITURA.search(cmd) and re.search(patron, cmd))


def solo_casillas(viejo, nuevo):
    return viejo.replace("- [ ]", "- [x]") == nuevo and viejo != nuevo


aprobado = os.path.exists(APROBACION)
datos = json.load(sys.stdin)
herramienta = datos.get("tool_name", "")
entrada = datos.get("tool_input") or {}

if herramienta == "Bash":
    cmd = entrada.get("command", "")
    if re.search(r"\bgit\s+add\s+(.*\s)?(-A|--all|\.)(\s|$)", cmd):
        bloquear("usa git add con rutas explícitas; git add -A y git add . están prohibidos.")
    if re.search(r"\bgit\s+commit\b[^|;&]*\s(--all|-[a-zA-Z]*a[a-zA-Z]*)(\s|$)", cmd):
        bloquear("git commit -a está prohibido; agrega los archivos con rutas explícitas.")
    if toca(cmd, INFORMES):
        bloquear("los informes de revisión, evaluación y verificación manual son del usuario y del revisor independiente.")
    if aprobado and toca(cmd, r"(^|[\s/'\"])(specs|prototipo)/"):
        bloquear("el plan está aprobado: specs/ y prototipo/ no se modifican. Para marcar una casilla de tasks.md, usa la herramienta Edit.")

elif herramienta in ("Write", "Edit", "MultiEdit", "NotebookEdit"):
    ruta = relativa(entrada.get("file_path") or entrada.get("notebook_path") or "")
    if PROTEGIDO.search(ruta):
        bloquear(f"{ruta} es un informe del usuario o del revisor independiente.")
    if aprobado and PLAN.search(ruta):
        if TAREAS.search(ruta):
            if herramienta == "Edit" and solo_casillas(entrada.get("old_string", ""), entrada.get("new_string", "")):
                sys.exit(0)
            if herramienta == "MultiEdit" and all(
                solo_casillas(e.get("old_string", ""), e.get("new_string", "")) for e in entrada.get("edits", [])
            ):
                sys.exit(0)
        bloquear(f"el plan está aprobado: {ruta} no se modifica (solo se permite marcar casillas de tasks.md con Edit).")

sys.exit(0)
