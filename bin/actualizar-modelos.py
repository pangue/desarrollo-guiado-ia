#!/usr/bin/env python3
"""Mantiene la lista de revisores: quita caídos y calibra modelos con dos exámenes."""
import json, re, subprocess, urllib.request
from datetime import datetime, timedelta
from pathlib import Path

CFG = Path.home() / "workspace-ia/config"
LISTA = CFG / "modelos-revisor.txt"
CALIBRADOS = CFG / "modelos-calibrados.txt"
RECHAZADOS = CFG / "modelos-rechazados.txt"
INCONCLUSOS = CFG / "modelos-inconclusos.txt"
EVIDENCIA = CFG / "calibraciones"
MAX_EXAMENES, CONTEXTO_MIN, TIEMPO, REINTENTO = 3, 128000, 300, timedelta(days=7)
PROMPT = ("Eres un revisor de código. Compara el código de src/core/ con la especificación de "
          "specs/data-model.md y specs/core-api.md. Busca discrepancias: factores de conversión, "
          "mensajes de error, nombres de funciones y reglas de validación. Para cada discrepancia "
          "indica archivo, línea, qué dice el código y qué dice la especificación. No inventes "
          "discrepancias: si no hay, dilo. Responde en español y termina SIEMPRE con una línea "
          "exacta: VEREDICTO: APROBADO o VEREDICTO: RECHAZADO.")
CUOTA = re.compile(r"free-models-per-day", re.I)
SATURADO = re.compile(r"\b429\b|Provider returned error|Rate limit", re.I)
DESCONTROL = re.compile(r"exceeded the \d+ output token maximum", re.I)

def lineas(p): return p.read_text().splitlines() if p.exists() else []
def modelos(p): return [l.split("#")[0].strip() for l in lineas(p) if l.split("#")[0].strip()]
def anotar(p, modelo, nota):
    with p.open("a") as f: f.write(f"{modelo}  # {datetime.now():%Y-%m-%d %H:%M} {nota}\n")

def examen(modelo, proyecto):
    try:
        r = subprocess.run(["agente", proyecto, "claude", "-p", PROMPT, "--model", modelo,
                            "--disallowedTools", "Write,Edit,Bash,Skill"],
                           capture_output=True, text=True, timeout=TIEMPO, stdin=subprocess.DEVNULL)
        return r.stdout + r.stderr
    except subprocess.TimeoutExpired:
        return "TIEMPO AGOTADO"

def evaluar(sal_a, sal_b):
    """Devuelve (resultado, motivo): aprobado / reprobado / inconcluso / cuota."""
    for s in (sal_a, sal_b):
        if CUOTA.search(s): return "cuota", "cuota agotada"
        if DESCONTROL.search(s): return "reprobado", "respuesta descontrolada (no termina)"
        if s == "TIEMPO AGOTADO": return "inconcluso", "tiempo agotado"
        if SATURADO.search(s): return "inconcluso", "proveedor saturado"
    a_veredicto = re.search(r"VEREDICTO:\W*RECHAZADO", sal_a)
    b_veredicto = re.search(r"VEREDICTO:\W*APROBADO", sal_b)
    if not re.search(r"VEREDICTO:", sal_a) or not re.search(r"VEREDICTO:", sal_b):
        return ("inconcluso", "error del proveedor") if "API Error" in sal_a + sal_b else ("reprobado", "no entregó veredicto")
    if not (a_veredicto and "0.3084" in sal_a and "Formato invalido" in sal_a):
        return "reprobado", "no detectó los errores sembrados"
    if not b_veredicto:
        return "reprobado", "inventó problemas en el código limpio"
    return "aprobado", "aprobó ambos exámenes"

with urllib.request.urlopen("https://openrouter.ai/api/v1/models", timeout=15) as r:
    datos = json.load(r)["data"]
disponibles = {m["id"] for m in datos}

# 1. Quitar caídos de la lista
lista = modelos(LISTA)
for m in [m for m in lista if m not in disponibles]:
    print(f"🗑  Quitado (ya no disponible): {m}")
lista = [m for m in lista if m in disponibles]

# 2. Qué examinar: primero los de la lista sin calibrar, luego candidatos nuevos
calibrados, rechazados = set(modelos(CALIBRADOS)), set(modelos(RECHAZADOS))
recientes = set()
for l in lineas(INCONCLUSOS):
    f = re.search(r"# (\d{4}-\d{2}-\d{2} \d{2}:\d{2})", l)
    espera = timedelta(days=1) if "proveedor saturado" in l else REINTENTO
    if f and datetime.now() - datetime.strptime(f.group(1), "%Y-%m-%d %H:%M") < espera:
        recientes.add(l.split("#")[0].strip())
excluir = calibrados | rechazados | recientes
pendientes = [m for m in lista if m not in excluir]
nuevos = [m["id"] for m in sorted(datos, key=lambda m: -(m.get("context_length") or 0))
          if m["id"].endswith(":free") and not m["id"].startswith("~")
          and "tools" in (m.get("supported_parameters") or [])
          and (m.get("context_length") or 0) >= CONTEXTO_MIN
          and m["id"] not in lista and m["id"] not in excluir and "nemotron-3-ultra" not in m["id"]]
a_examinar = (pendientes + nuevos)[:MAX_EXAMENES]
if not a_examinar:
    print("Nada que calibrar por ahora.")

# 3. Exámenes
EVIDENCIA.mkdir(exist_ok=True)
for m in a_examinar:
    print(f"🧪 Calibrando {m}...")
    sal_a = examen(m, "prueba-revisor")
    sal_b = "" if sal_a == "TIEMPO AGOTADO" or CUOTA.search(sal_a) or SATURADO.search(sal_a) else examen(m, "prueba-revisor-control")
    resultado, motivo = evaluar(sal_a, sal_b)
    sello = f"{datetime.now():%Y%m%d-%H%M}"
    (EVIDENCIA / f"{m.replace('/', '_').replace(':', '_')}-{sello}.md").write_text(
        f"# Calibración de {m} ({sello}): {resultado} — {motivo}\n\n## Examen con errores\n\n{sal_a}\n\n## Examen de control\n\n{sal_b}\n")
    if resultado == "cuota":
        print("⛔ Cuota agotada: se detiene sin marcar al modelo."); break
    if resultado == "aprobado":
        anotar(CALIBRADOS, m, motivo); calibrados.add(m)
        if m not in lista: lista.append(m)
        print(f"   ✅ {motivo}")
    elif resultado == "reprobado":
        anotar(RECHAZADOS, m, motivo)
        lista = [x for x in lista if x != m]
        print(f"   ❌ Reprobado: {motivo}")
    else:
        anotar(INCONCLUSOS, m, motivo)
        print(f"   ⏸  Inconcluso ({motivo}): se reintentará más adelante")

# 4. Guardar la lista: calibrados primero, NVIDIA al final
lista.sort(key=lambda x: (x not in calibrados, x.startswith("nvidia/")))
LISTA.write_text("# Revisores en orden de preferencia. Gestionado por actualizar-modelos.\n" + "\n".join(lista) + "\n")

# 5. Agente principal y subagentes: solo informar
sugerido = next((x for x in lista if x in calibrados), None)
usos = [(l.split("=", 1)[1].strip(), "agente principal (openrouter.env)")
        for l in lineas(CFG / "openrouter.env") if re.match(r"ANTHROPIC_(DEFAULT_\w+_)?MODEL=", l)]
for a in sorted((CFG / "claude/agents").glob("*.md")):
    usos += [(l.split(":", 1)[1].strip(), f"subagente {a.stem}") for l in lineas(a) if l.startswith("model:")]
for modelo, donde in sorted(set(usos)):
    if modelo not in disponibles:
        print(f"⚠ {donde} usa {modelo}, que ya no está disponible. "
              f"Reemplazo calibrado sugerido: {sugerido or '(ninguno calibrado todavía)'}")
print("--- Lista de revisores (✔ = calibrado) ---")
for x in lista:
    print(("  ✔ " if x in calibrados else "  · ") + x)
