#!/usr/bin/env bash
set -euo pipefail

cd /mnt/d/UiUx

VENV_DIR="$HOME/.venv_uiux"
if [ ! -f "$VENV_DIR/bin/activate" ]; then
    echo "Entorno virtual no encontrado en $VENV_DIR" >&2
    exit 1
fi

# shellcheck disable=SC1091
source "$VENV_DIR/bin/activate"

HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8000}"

exec uvicorn app.main:app --host "$HOST" --port "$PORT" --reload
