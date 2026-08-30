-- Cuánto lleva ocupada cada mesa.
--
-- `v_table_map` ya traía `open_order_opened_at`, así que el dato para medir existía. Lo
-- que faltaba era con qué compararlo SIN depender del reloj del navegador.
--
-- POR QUÉ NO BASTA `Date.now()`. La estación de Caja es una máquina cualquiera y su
-- reloj puede estar desajustado. Restar una hora del servidor contra una hora del
-- navegador produce duraciones que no existen — y con un desajuste grande, negativas:
-- una mesa que lleva media hora mostraría «-3 h», que parece un programa roto.
--
-- La vista devuelve ahora `server_now`, la hora del servidor en el momento de la
-- consulta. Con eso el cliente calcula UNA vez la diferencia entre los dos relojes y la
-- aplica a todos los cálculos: las dos puntas de la resta salen de la misma fuente.
--
-- Se recrea la vista completa porque `create or replace view` no admite agregar una
-- columna en medio; se agrega al final para no mover el resto.
drop view if exists public.v_table_map;

create view public.v_table_map
with (security_invoker = on) as
select
  t.id                     as table_id,
  t.label                  as table_label,
  t.seats,
  t.sort_order,
  t.dining_room_id,
  r.name                   as dining_room_name,
  r.sort_order             as dining_room_sort_order,
  t.assigned_waiter_id,
  w.full_name              as assigned_waiter_name,
  o.id                     as open_order_id,
  o.status                 as open_order_status,
  o.total                  as open_order_total,
  o.opened_at              as open_order_opened_at,
  o.printed_at             as open_order_printed_at,
  (o.id is not null)       as is_occupied,
  coalesce(i.items_count, 0)         as items_count,
  coalesce(i.unprinted_count, 0) > 0 as has_unprinted_items,
  coalesce(c.checks_count, 0)        as checks_count,
  -- La hora del servidor al momento de consultar. Es lo que permite medir sin confiar
  -- en el reloj de la estación de Caja.
  now()                    as server_now
from public.tables t
join public.dining_rooms r on r.id = t.dining_room_id
left join public.profiles w on w.id = t.assigned_waiter_id
left join public.orders o
       on o.table_id = t.id
      and o.status in ('pendiente', 'impreso', 'en_mesa')
left join lateral (
  select count(*) filter (where oi.voided_at is null)                             as items_count,
         count(*) filter (where oi.printed_at is null and oi.voided_at is null)    as unprinted_count
    from public.order_items oi where oi.order_id = o.id
) i on true
left join lateral (
  select count(*) as checks_count from public.order_checks oc where oc.order_id = o.id
) c on true
where t.is_active and r.is_active;
