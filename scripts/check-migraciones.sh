#!/bin/sh
# ¿El conjunto completo de migraciones corre limpio sobre una base vacía?
#
# POR QUÉ EXISTE. Aplicar migraciones una por una sobre la base de desarrollo no prueba
# nada: ahí los objetos ya existen, así que un `create view` que no tolera que la vista
# exista, un orden equivocado o una dependencia que falta pasan desapercibidos — hasta
# que alguien corre `db:push` sobre una base limpia y falla el despliegue.
#
# Ya pasó: `relation "v_table_time_daily" already exists`.
#
# Se crea una base desechable al lado, se aplican TODAS en orden, y se borra.
#
#     pnpm test:migraciones
set -e

if [ -z "$SUPABASE_DB_URL" ]; then
  echo "Falta SUPABASE_DB_URL. Usa: node --env-file=.env.local … o exporta la variable."
  exit 1
fi

TMPDB="xeiva_check_migraciones"
BASE_URL="${SUPABASE_DB_URL%/*}"
TMP_URL="$BASE_URL/$TMPDB"

limpiar() {
  psql "$SUPABASE_DB_URL" -q -c "drop database if exists $TMPDB;" 2>/dev/null || true
}
trap limpiar EXIT

limpiar
psql "$SUPABASE_DB_URL" -q -c "create database $TMPDB;"

# Una base "vacía" de Supabase NO es una base vacía de Postgres: ya trae el esquema
# `auth`, los roles y la publicación de Realtime. Sin esto la prueba mediría el andamio.
psql "$TMP_URL" -q -v ON_ERROR_STOP=1 -f supabase/tests/esqueleto_supabase.sql

fallos=0
for f in supabase/migrations/*.sql; do
  nombre=$(basename "$f")
  if salida=$(psql "$TMP_URL" -v ON_ERROR_STOP=1 -q -f "$f" 2>&1); then
    echo "  OK    $nombre"
  else
    echo "  FALLA $nombre"
    echo "$salida" | head -4 | sed 's/^/          /'
    fallos=$((fallos + 1))
  fi
done

echo ""
if [ "$fallos" -eq 0 ]; then
  echo "Las migraciones corren limpias sobre una base vacía."
else
  echo "$fallos migración(es) fallaron. Una migración tiene que poder aplicarse sobre una"
  echo "base limpia Y sobre una que ya la tiene: usa 'create or replace' o 'drop … if exists'."
  exit 1
fi
