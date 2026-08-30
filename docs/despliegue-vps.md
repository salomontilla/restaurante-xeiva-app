# Desplegar el esquema al VPS

Supabase self-hosted en Docker (Coolify), VPS Contabo. El contenedor de Postgres **no
publica el puerto 5432 al host**, así que se llega por un túnel SSH.

## El túnel

```bash
ssh -N -L 54322:10.0.2.5:5432 fabsoft@95.111.232.112
```

`10.0.2.5` es la IP del contenedor `supabase-db-…` dentro de la red de Docker. Ese destino
lo resuelve el VPS, que sí alcanza la red interna aunque el puerto no esté publicado.

**Esa IP cambia cuando Docker recrea el contenedor** — cualquier redespliegue desde Coolify
rompe el túnel, y el síntoma es un `Connection refused` que no explica nada. Para volver a
averiguarla:

```bash
ssh fabsoft@95.111.232.112 \
  'docker inspect supabase-db-cez9kjjx5vutrp9yvt1dwhux \
     --format "{{range \$n,\$c := .NetworkSettings.Networks}}{{\$n}} => {{\$c.IPAddress}}{{println}}{{end}}"'
```

Si eso se vuelve incómodo, la alternativa estable es publicar el puerto atado a la loopback
del VPS (`127.0.0.1:5433:5432` en Coolify). Con el `127.0.0.1:` delante **no queda expuesto
a internet** —solo alcanzable desde el propio VPS, o sea por el túnel— y sobrevive a los
redespliegues.

## Aplicar migraciones

```bash
# Ver qué falta, sin escribir nada
DB_URL="postgresql://postgres:LA_CLAVE@127.0.0.1:54322/postgresxeiva" \
  pnpm db:push:remoto --dry-run

# Aplicarlas
DB_URL="postgresql://postgres:LA_CLAVE@127.0.0.1:54322/postgresxeiva" \
  pnpm db:push:remoto
```

Usa **`127.0.0.1` y no `localhost`**: en Mac `localhost` puede resolver a `::1` (IPv6)
mientras el túnel escucha en IPv4, y da `Connection refused` sin explicar por qué.

### Por qué no `supabase db push`

El CLI decide si exige TLS comparando el puerto de la URL con el `port` de `config.toml`
(hoy `54342`):

| Puerto | El CLI dice | TLS |
|---|---|---|
| `54342` | "Connecting to **local** database" | no exige |
| cualquier otro | "Connecting to **remote** database" | **exige** |

El Postgres del contenedor trae `ssl = off`, así que la conexión se cae con
`server refused TLS connection`. **`sslmode=disable` en la URL no ayuda: el CLI lo ignora.**

TLS ahí sería redundante de todos modos — el tráfico ya va cifrado por el túnel SSH.

`scripts/push-migraciones.sh` hace lo mismo que `db push`: mira qué hay registrado en
`supabase_migrations.schema_migrations`, aplica lo que falta en orden, **cada migración en
su propia transacción**, y la registra solo si se aplicó completa. Si una falla no deja
nada a medias ni la registra, así que el siguiente intento retoma desde ahí.

## Permisos que hubo que otorgar

En Supabase self-hosted `postgres` **no es superusuario** — el dueño de la base es
`supabase_admin`. Faltaban dos permisos, ambos mínimos:

```sql
grant create on database postgresxeiva to postgres;  -- crear supabase_migrations
grant create on schema public to postgres;           -- crear las tablas del proyecto
```

El segundo hace falta porque en Postgres 15 `public` ya no concede `CREATE` por defecto.
Con esto los objetos quedan con dueño `postgres`, que es el mismo modelo de Supabase Cloud.

## Estado tras el primer despliegue

13 tablas · 7 vistas · 32 funciones · 24 políticas RLS · 13 de 13 tablas con RLS activa.

## Pendiente: rotar credenciales

- **`POSTGRES_PASSWORD`** — la actual es débil y quedó en texto plano en un chat.
- **`SERVICE_ROLE_KEY`** — por lo mismo, y es el más sensible de los dos: **salta toda la
  RLS**.

Al rotarlas hay que actualizar `.env.local` y las variables en Coolify.
