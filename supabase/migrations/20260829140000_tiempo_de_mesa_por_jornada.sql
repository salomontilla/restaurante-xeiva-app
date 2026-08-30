-- Cuánto duran las mesas, por jornada.
--
-- MEDIANA Y NO PROMEDIO, y los datos reales lo dejan sin discusión. Sobre los pedidos
-- que hay hoy en la base:
--
--     promedio  1401 min      (23 horas)
--     mediana      2 min
--
-- El promedio es setecientas veces la mediana porque cuatro pedidos quedaron abiertos
-- días enteros. Un promedio así no describe a ninguna mesa real: describe el olvido.
--
-- LAS MESAS SIN CERRAR SE CUENTAN APARTE, NO SE ESCONDEN. Descartarlas en silencio
-- taparía un problema de operación —alguien no cerró la mesa— que el dueño necesita ver.
-- Y dejarlas dentro arruina hasta el percentil 90, que con estos datos se iba a 78 horas.
-- Así que salen del cálculo Y se reportan con su propio contador.
--
-- EL UMBRAL SON 6 HORAS y no es arbitrario: el restaurante cierra a las 5:00 PM y una
-- jornada completa dura menos que eso. Una mesa que figura abierta más de seis horas no
-- es una comida larga, es una mesa que nadie cerró.
-- `drop ... if exists` y no `create view` a secas: una migración tiene que poder correr
-- sobre una base que ya la tiene aplicada. Y no `create or replace view` porque ese exige
-- que la lista de columnas sea idéntica, así que se rompería al agregar una columna.
drop view if exists public.v_table_time_daily;

create view public.v_table_time_daily
with (security_invoker = on) as
with duraciones as (
  select
    o.business_date,
    o.dining_room_id,
    extract(epoch from (o.closed_at - o.opened_at)) / 60 as minutos
  from public.orders o
  where o.status = 'cerrado'
    and o.closed_at is not null
)
select
  business_date,
  -- Sobre cuántas mesas se calculó. Sin esto, una mediana de una sola mesa se leería
  -- igual que una de sesenta.
  count(*) filter (where minutos <= 360)                          as mesas_medidas,
  -- Las que quedaron abiertas más de la jornada entera: dato de operación, no de tiempo.
  count(*) filter (where minutos > 360)                           as mesas_sin_cerrar,
  round(percentile_cont(0.5) within group (order by minutos)
        filter (where minutos <= 360))                            as mediana_min,
  -- El percentil 90 dice qué tan largas son las largas. La mediana sola no lo cuenta.
  round(percentile_cont(0.9) within group (order by minutos)
        filter (where minutos <= 360))                            as p90_min
from duraciones
group by business_date;
