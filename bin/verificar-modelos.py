#!/usr/bin/env python3
"""Verifica que los modelos del sistema sigan disponibles en OpenRouter (no consume cuota)."""
import json, re, sys, urllib.request
from pathlib import Path

cfg = Path.home() / "workspace-ia/config"
try:
    with urllib.request.urlopen("https://openrouter.ai/api/v1/models", timeout=8) as r:
        disponibles = {m["id"] for m in json.load(r)["data"]}
except Exception:
    print("⚠ No se pudo consultar OpenRouter (¿sin conexión?). Se omite la verificación de modelos.")
    sys.exit(0)

usos = {}
def usar(modelo, donde):
    usos.setdefault(modelo, set()).add(donde)

for linea in (cfg / "openrouter.env").read_text().splitlines():
    if re.match(r"ANTHROPIC_(DEFAULT_\w+_)?MODEL=", linea):
        usar(linea.split("=", 1)[1].strip(), "agente principal (openrouter.env)")
for a in sorted((cfg / "claude/agents").glob("*.md")):
    for linea in a.read_text().splitlines():
        if linea.startswith("model:"):
            usar(linea.split(":", 1)[1].strip(), "subagente " + a.stem)
for linea in (cfg / "modelos-revisor.txt").read_text().splitlines():
    linea = linea.strip()
    if linea and not linea.startswith("#"):
        usar(linea, "lista de revisores")

caidos = {m: d for m, d in usos.items() if m not in disponibles}
if not caidos:
    sys.exit(0)
print("⚠ Modelos que ya no están disponibles en OpenRouter:")
for m, d in caidos.items():
    print("   ❌ " + m + "  →  usado en: " + ", ".join(sorted(d)))
print("   Ejecuta: actualizar-modelos")
sys.exit(1)
