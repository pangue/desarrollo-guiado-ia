#!/usr/bin/env bash
# Instalador de desarrollo-guiado-ia.
# Uso: ./instalar.sh [--sin-imagen]
set -euo pipefail
R="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
W="$HOME/workspace-ia"
BIN="$HOME/.local/bin"
CONSTRUIR=1; [ "${1:-}" = "--sin-imagen" ] && CONSTRUIR=0

ok()    { echo "✅ $*"; }
aviso() { echo "⚠  $*"; }
error() { echo "❌ $*" >&2; exit 1; }

echo "== 1/6 Requisitos"
for c in podman git python3 curl; do
  command -v "$c" >/dev/null || error "Falta '$c'. Instálalo y vuelve a ejecutar."
done
ok "podman, git, python3 y curl disponibles"

echo "== 2/6 Carpetas"
mkdir -p "$W"/{proyectos,aprobaciones,entregas,config/calibraciones} "$BIN"
ok "$W"

echo "== 3/6 Configuración de Claude Code"
C="$W/config/claude"
if [ -d "$C" ]; then
  r="$W/config/respaldo-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$r"
  for x in CLAUDE.md settings.json agents skills bin hooks; do
    [ -e "$C/$x" ] && cp -r "$C/$x" "$r/"
  done
  aviso "Ya existía una configuración: respaldo en $r"
fi
mkdir -p "$C"
cp -r "$R"/claude/{CLAUDE.md,settings.json,agents,skills,bin,hooks} "$C/"
chmod +x "$C"/bin/* "$C"/hooks/*.py
[ -f "$W/config/claude.json" ] || echo '{"hasCompletedOnboarding": true}' > "$W/config/claude.json"
[ -f "$W/config/modelos-revisor.txt" ] || cp "$R/config/modelos-revisor.txt" "$W/config/"
ok "reglas, skills, agentes y hook instalados"

echo "== 4/6 Clave de OpenRouter"
E="$W/config/openrouter.env"
if [ -f "$E" ] && ! grep -q PEGA_AQUI "$E"; then
  ok "ya existe $E (no se modifica)"
else
  echo "Crea una clave en https://openrouter.ai/keys"
  echo "Se guarda solo en $E, con permisos 600; nunca en el repositorio."
  read -rsp "Pega tu clave de OpenRouter (no se mostrará): " clave; echo
  [[ "$clave" == sk-or-* ]] || error "La clave debe empezar con sk-or-"
  umask 077
  sed "s|PEGA_AQUI_TU_CLAVE_DE_OPENROUTER|$clave|" "$R/config/openrouter.env.ejemplo" > "$E"
  chmod 600 "$E"; unset clave
  ok "clave guardada en $E"
fi

echo "== 5/6 Comandos y exámenes"
for f in "$R"/bin/*; do install -m 755 "$f" "$BIN/"; done
case ":$PATH:" in
  *":$BIN:"*) ok "comandos instalados en $BIN" ;;
  *) aviso "Comandos instalados en $BIN, pero no está en tu PATH: agrégalo en ~/.bashrc" ;;
esac
for e in prueba-revisor prueba-revisor-control; do
  d="$W/proyectos/$e"
  if [ ! -d "$d" ]; then
    cp -r "$R/examenes/$e" "$d"
    git -C "$d" init -q -b main
    git -C "$d" add -A
    git -C "$d" -c user.name=Instalador -c user.email=instalador@local commit -qm "Examen de calibración"
  fi
done
ok "exámenes de calibración en $W/proyectos"

echo "== 6/6 Imagen del contenedor"
if [ "$CONSTRUIR" -eq 1 ]; then
  podman build -t agente-dev --build-arg UID="$(id -u)" "$R/imagen"
  ok "imagen agente-dev lista"
else
  aviso "construcción de la imagen omitida (--sin-imagen)"
fi

echo
echo "Instalación terminada. Para tu primer proyecto:"
echo "  nuevo-proyecto mi-app"
echo "  (completa IDEA.md) y luego: agente mi-app"
