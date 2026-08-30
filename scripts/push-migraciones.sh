#!/bin/sh
# Aplica las migraciones pendientes a una base, y las registra.
#
# POR QUÉ EXISTE, en vez de usar `supabase db push`.
#
# El CLI decide si exige TLS comparando el puerto de la URL con el `port` de
# `config.toml`: si coincide lo trata como "base local" y no pide TLS; si no, lo trata
# como remoto y lo exige. Un Supabase self-hosted detrás de un túnel SSH cae en el
# segundo caso, y esos contenedores traen `ssl = off`, así que la conexión se cae con
# «server refused TLS connection». `sslmode=disable` en la URL no ayuda: el CLI lo ignora.
#
# TLS ahí sería redundante de todos modos: el tráfico ya va cifrado por el túnel SSH.
#
# Esto hace lo mismo que `db push`: mira qué hay registrado en
# `supabase_migrations.schema_migrations`, aplica lo que falta EN ORDEN, cada una dentro
# de su propia transacción, y la registra solo si se aplicó completa. El CLI reconoce
# después esas migraciones como aplicadas.
#
#     DB_URL="postgresql://..." sh scripts/push-migraciones.sh [--dry-run]
set -e

if [ -z "$DB_URL" ]; then
  echo "Falta DB_URL."
  echo "  DB_URL=\"postgresql://postgres:...@127.0.0.1:54322/basedatos\" sh $0"
  exit 1
fi

SIMULAR=0
[ "$1" = "--dry-run" ] && SIMULAR=1

# Sin credenciales en pantalla: esto se pega en chats y en tickets.
echo "destino: $(echo "$DB_URL" | sed -E 's|://[^@]*@|://***@|')"
[ "$SIMULAR" = "1" ] && echo "SIMULACIÓN: no se escribe nada."
echo ""

# La tabla de registro, con la misma forma que crea el CLI.
if [ "$SIMULAR" = "0" ]; then
  psql "$DB_URL" -q -v ON_ERROR_STOP=1 <<'SQL'
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (
  version text primary key,
  statements text[],
  name text
);
SQL
fi

aplicadas=0
saltadas=0

for archivo in supabase/migrations/*.sql; do
  nombre=$(basename "$archivo")
  version=$(echo "$nombre" | cut -d_ -f1)

  ya=$(psql "$DB_URL" -At -c \
    "select 1 from supabase_migrations.schema_migrations where version = '$version';" 2>/dev/null || echo "")

  if [ -n "$ya" ]; then
    echo "  ya estaba   $nombre"
    saltadas=$((saltadas + 1))
    continue
  fi

  if [ "$SIMULAR" = "1" ]; then
    echo "  aplicaría   $nombre"
    aplicadas=$((aplicadas + 1))
    continue
  fi

  # Una transacción por migración: si algo falla, esa migración no deja nada a medias
  # NI queda registrada. El siguiente intento la vuelve a encontrar pendiente.
  if salida=$(psql "$DB_URL" -v ON_ERROR_STOP=1 -q --single-transaction \
                -c "\\set ON_ERROR_STOP on" -f "$archivo" \
                -c "insert into supabase_migrations.schema_migrations (version, name)
                    values ('$version', '$nombre');" 2>&1); then
    echo "  APLICADA    $nombre"
    aplicadas=$((aplicadas + 1))
  else
    echo "  FALLÓ       $nombre"
    echo "$salida" | head -6 | sed 's/^/                /'
    echo ""
    echo "Nada quedó a medias: esa migración se revirtió entera y no se registró."
    echo "Corrige y vuelve a correr; retoma desde donde se quedó."
    exit 1
  fi
done

echo ""
if [ "$aplicadas" -eq 0 ]; then
  echo "Sin pendientes: la base ya está al día ($saltadas migraciones)."
else
  [ "$SIMULAR" = "1" ] \
    && echo "$aplicadas pendiente(s), $saltadas ya aplicada(s). Sin --dry-run se aplicarían." \
    || echo "$aplicadas aplicada(s), $saltadas ya estaban."
fi
