-- El mínimo de Supabase que las migraciones dan por hecho.
--
-- Una base "vacía" de Supabase NO es una base vacía de Postgres: trae el esquema `auth`
-- ya montado. Esto reproduce solo lo que las migraciones de este proyecto tocan —
-- `auth.users` y `auth.uid()`— para poder aplicarlas sobre una base desechable y
-- comprobar que el conjunto corre en orden.
--
-- No pretende ser Supabase: es el andamio de la prueba.
create schema if not exists auth;

create table if not exists auth.users (
  id uuid primary key default gen_random_uuid(),
  email text
);

-- En Supabase esto lee el claim `sub` del JWT. Aquí basta con que exista y tenga la
-- misma firma: lo que se prueba es que las migraciones se apliquen, no la autenticación.
create or replace function auth.uid()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('request.jwt.claims', true)::jsonb->>'sub', '')::uuid;
$$;

-- Los roles que las políticas RLS nombran.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then
    create role service_role nologin noinherit bypassrls;
  end if;
end
$$;

-- La publicación de Realtime. También la crea Supabase al inicializar, no las
-- migraciones: estas solo le agregan tablas.
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
end
$$;
