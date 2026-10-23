#!/usr/bin/env bash
# Genera un .env con secretos aleatorios. Idempotente: si el archivo ya existe, no lo pisa.
set -euo pipefail

cd "$(dirname "$0")/.."

if [[ -f .env ]]; then
  echo ".env ya existe, no se toca. Borralo si querés regenerar los secretos."
  exit 0
fi

if ! command -v openssl >/dev/null 2>&1; then
  echo "Hace falta openssl para generar los secretos." >&2
  exit 1
fi

cat > .env <<EOF
# Generado por scripts/setup-env.sh. No se versiona: está en .gitignore.
DB_NAME=forohub
DB_USER=forohub
DB_PASSWORD=$(openssl rand -base64 24 | tr -d '/+=' | head -c 32)
JWT_SECRET=$(openssl rand -base64 48 | tr -d '/+=' | head -c 64)
EOF

chmod 600 .env
echo ".env creado con secretos aleatorios. Ya podés correr: docker compose up --build"
