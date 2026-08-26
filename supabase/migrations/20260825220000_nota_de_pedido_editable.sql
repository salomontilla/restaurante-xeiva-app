-- Nota del pedido editable después de creado.
--
-- `submit_order` solo escribía `orders.note` en el INSERT, así que la nota que el mesero
-- escribiera después del primer envío se perdía en silencio: la cabecera se ignora
-- cuando el pedido ya existe. Esto agrega el UPDATE en esa rama.
--
-- Se resuelve dentro de `submit_order` y NO con una función aparte a propósito: el
-- outbox del mesero tiene un solo tipo de operación (ver modules/offline/outbox.ts), y
-- eso es lo que hace que reintentar en orden sea trivial. Una segunda operación
-- obligaría a razonar sobre dependencias entre ops cuando vuelve la señal.

create or replace function public.submit_order(p_order jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid       uuid := auth.uid();
  v_role      public.user_role := public.app_role();
  v_order_id  uuid := nullif(p_order->>'id', '')::uuid;
  v_table_id  uuid := nullif(p_order->>'table_id', '')::uuid;
  v_client_at timestamptz := coalesce(nullif(p_order->>'client_created_at', '')::timestamptz, now());
  v_table     public.tables;
  v_order     public.orders;
  v_check_id  uuid;
  v_open_id   uuid;
begin
  if v_role is null then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN');
  end if;
  if v_order_id is null then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND');
  end if;

  select * into v_order from public.orders where id = v_order_id for update;

  if found then
    -- Reintento o adición sobre un pedido que ya existe.
    if v_order.status in ('cerrado', 'anulado') then
      return jsonb_build_object('ok', false, 'code', 'ORDER_CLOSED', 'order_id', v_order.id);
    end if;

    -- La nota DEL PEDIDO (no la de una línea) sí se puede cambiar mientras la mesa
    -- siga abierta: es una instrucción sobre la mesa entera —"la señora es alérgica al
    -- maní", "van a pagar por separado"— y el mesero se entera de eso en cualquier
    -- momento, no solo al abrir.
    --
    -- Distinto de la nota por línea, que se congela al imprimirse: esa ya está en el
    -- papel que el cocinero tiene en la mano. La del pedido no viaja sola a Cocina.
    --
    -- Se usa `?` y no `is not null` para poder distinguir "no mandó nota en este envío"
    -- (no tocar) de "mandó nota vacía" (borrarla).
    if p_order ? 'note' then
      update public.orders
         set note = nullif(p_order->>'note', '')
       where id = v_order.id;

      -- v_order quedó leído antes del update; se refresca para que el JSON de vuelta
      -- lleve la nota nueva y el cliente no tenga que volver a consultar.
      select * into v_order from public.orders where id = v_order.id;
    end if;
  else
    select * into v_table from public.tables where id = v_table_id and is_active for update;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'NOT_FOUND');
    end if;

    -- Un mesero no puede abrir pedido en una mesa que tomó otro.
    if v_role = 'mesero'
       and v_table.assigned_waiter_id is not null
       and v_table.assigned_waiter_id <> v_uid then
      return jsonb_build_object('ok', false, 'code', 'FORBIDDEN');
    end if;

    select o.id into v_open_id
      from public.orders o
     where o.table_id = v_table_id and o.status in ('pendiente', 'impreso', 'en_mesa')
     limit 1;

    if v_open_id is not null then
      -- La mesa ya tenía otro pedido abierto. La UI ofrece fusionar: reenviar las
      -- mismas líneas con ese order_id (las líneas conservan su uuid, sigue siendo
      -- idempotente).
      return jsonb_build_object('ok', false, 'code', 'TABLE_ALREADY_OPEN',
                                'current_order_id', v_open_id);
    end if;

    -- Mesa libre y sin dueño: el mesero la toma automáticamente al abrirla.
    if v_table.assigned_waiter_id is null and v_role = 'mesero' then
      update public.tables set assigned_waiter_id = v_uid where id = v_table_id;
      v_table.assigned_waiter_id := v_uid;
    end if;

    begin
      insert into public.orders (id, table_id, dining_room_id, table_label, waiter_id,
                                 note, client_created_at, created_by)
      values (v_order_id, v_table_id, v_table.dining_room_id, v_table.label,
              v_table.assigned_waiter_id, nullif(p_order->>'note', ''), v_client_at, v_uid)
      on conflict (id) do nothing;
    exception when unique_violation then
      -- Carrera: otro envío abrió pedido en esta mesa entre el SELECT y el INSERT.
      select o.id into v_open_id from public.orders o
       where o.table_id = v_table_id and o.status in ('pendiente', 'impreso', 'en_mesa') limit 1;
      return jsonb_build_object('ok', false, 'code', 'TABLE_ALREADY_OPEN',
                                'current_order_id', v_open_id);
    end;

    -- Todo pedido nace con una subcuenta. Si nadie divide, es la cuenta completa y
    -- el usuario nunca ve el concepto.
    insert into public.order_checks (order_id, seq) values (v_order_id, 1)
      on conflict (order_id, seq) do nothing;
  end if;

  if not public.can_edit_order(v_order_id) then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN');
  end if;

  -- Las líneas nuevas entran a la primera subcuenta sin pagar.
  select c.id into v_check_id
    from public.order_checks c
   where c.order_id = v_order_id and c.paid_at is null
   order by c.seq
   limit 1;

  if v_check_id is null then
    return jsonb_build_object('ok', false, 'code', 'ALL_CHECKS_PAID');
  end if;

  -- Se resuelve el precio contra el catálogo SIN filtrar por is_active: si el admin
  -- desactivó un plato mientras el mesero estaba sin señal, la comida ya se sirvió y
  -- no se puede rechazar un pedido físico por un cambio de carta.
  insert into public.order_items (
    id, order_id, check_id, menu_item_id, variant_id, qty,
    unit_price, item_name, variant_name, note, client_created_at, created_by
  )
  select
    (e->>'id')::uuid,
    v_order_id,
    v_check_id,
    mi.id,
    mv.id,
    greatest(coalesce((e->>'qty')::int, 1), 1),
    coalesce(mv.price, mi.base_price),
    mi.name,
    mv.name,
    nullif(e->>'note', ''),
    coalesce(nullif(e->>'client_created_at', '')::timestamptz, v_client_at),
    v_uid
  from jsonb_array_elements(coalesce(p_order->'items', '[]'::jsonb)) as e
  join public.menu_items mi on mi.id = nullif(e->>'menu_item_id', '')::uuid
  left join public.menu_item_variants mv
         on mv.id = nullif(e->>'variant_id', '')::uuid
        and mv.menu_item_id = mi.id
  on conflict (id) do nothing;

  select * into v_order from public.orders where id = v_order_id;

  return jsonb_build_object(
    'ok', true, 'code', null,
    'order', to_jsonb(v_order),
    'items', coalesce((
      select jsonb_agg(to_jsonb(i) order by i.client_created_at, i.created_at)
        from public.order_items i where i.order_id = v_order_id
    ), '[]'::jsonb)
  );
end;
$$;
