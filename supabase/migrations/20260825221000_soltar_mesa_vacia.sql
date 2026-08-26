-- Soltar una mesa que se tomó por error.
--
-- El caso real: el mesero va a tocar "Mesa 5", el dedo cae en "Mesa 6", y la 6 le queda
-- asignada. Hasta ahora no había forma de deshacerlo desde el celular — la mesa se veía
-- ocupada para todos los demás meseros hasta que alguien la cobrara, y no había nada
-- que cobrar.
--
-- La condición es estricta a propósito: solo se suelta si la mesa está REALMENTE vacía.
-- Un pedido con líneas ya es comida que alguien pidió, y soltarlo dejaría un pedido
-- huérfano sin dueño. Eso lo resuelve Caja, no un botón en el celular.
--
-- "Vacía" significa las tres cosas a la vez:
--   1. la mesa es de quien la está soltando (o quien pide es Caja/Admin)
--   2. no hay ningún pedido abierto en ella con líneas vivas
--   3. si hay un pedido abierto sin líneas, se anula junto con la mesa
--
-- El punto 3 existe porque `openDraft` crea el pedido en el celular apenas se abre la
-- mesa: si el mesero alcanzó a enviar y después se dio cuenta del error, hay una
-- cabecera de pedido sin una sola línea. Eso no es comida, es basura, y se limpia.

create or replace function public.release_table(p_table_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid       uuid := auth.uid();
  v_role      public.user_role := public.app_role();
  v_table     public.tables;
  v_order     public.orders;
  v_live_items int;
begin
  if v_role is null then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN');
  end if;

  select * into v_table from public.tables where id = p_table_id and is_active for update;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND');
  end if;

  -- Un mesero solo suelta lo suyo. Caja y Admin pueden soltar cualquiera: son quienes
  -- arreglan los enredos del salón.
  if v_role = 'mesero' and v_table.assigned_waiter_id is distinct from v_uid then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN');
  end if;

  select * into v_order
    from public.orders
   where table_id = p_table_id
     and status in ('pendiente', 'impreso', 'en_mesa')
   limit 1
     for update;

  if found then
    select count(*) into v_live_items
      from public.order_items
     where order_id = v_order.id
       and voided_at is null;

    -- Hay comida pedida: esto ya no es un toque por error.
    if v_live_items > 0 then
      return jsonb_build_object('ok', false, 'code', 'ORDER_HAS_ITEMS',
                                'order_id', v_order.id, 'items', v_live_items);
    end if;

    -- Cabecera vacía: se anula con la mesa.
    --
    -- `closed_at` y `closed_by` se quedan en NULL a la fuerza: la restricción
    -- orders_closed_consistency exige (status = 'cerrado') = (closed_at is not null),
    -- así que un pedido 'anulado' con fecha de cierre no entra. La consecuencia es que
    -- aquí NO queda registrado quién soltó la mesa — y está bien, porque lo que se
    -- anula es una cabecera sin una sola línea: no hay comida ni plata de por medio.
    -- Si algún día hiciera falta esa trazabilidad, hay que tocar la restricción
    -- primero, no meterle datos que la violen.
    update public.orders
       set status = 'anulado'
     where id = v_order.id;
  end if;

  update public.tables set assigned_waiter_id = null where id = p_table_id;

  return jsonb_build_object('ok', true, 'code', null,
                            'released_order_id', v_order.id);  -- null si no había pedido
end;
$$;

revoke all on function public.release_table(uuid) from public;
grant execute on function public.release_table(uuid) to authenticated;
