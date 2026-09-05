-- get_order_bill · payload para imprimir la cuenta / pre-cuenta con precios
-- Permite imprimir la cuenta antes de registrar el pago:
--   - Si p_check_id es null: devuelve el total y todos los ítems de la mesa.
--   - Si p_check_id tiene uuid: devuelve el total y los ítems de esa subcuenta específica.

create or replace function public.get_order_bill(p_order_id uuid, p_check_id uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_check public.order_checks;
  v_checks_count int;
  v_total numeric(12, 2);
begin
  if not public.is_caja_or_admin() then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN');
  end if;

  select * into v_order from public.orders where id = p_order_id;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND');
  end if;

  select count(*) into v_checks_count from public.order_checks where order_id = p_order_id;

  if p_check_id is not null then
    select * into v_check from public.order_checks where id = p_check_id and order_id = p_order_id;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'NOT_FOUND');
    end if;
    v_total := v_check.total;
  else
    v_total := v_order.total;
  end if;

  return jsonb_build_object(
    'ok', true, 'code', null,
    'restaurant', (select to_jsonb(s) from public.restaurant_settings s where s.id),
    'order', to_jsonb(v_order),
    'check', case
      when v_check.id is not null then jsonb_build_object(
        'id', v_check.id,
        'seq', v_check.seq,
        'total', v_check.total
      )
      else jsonb_build_object(
        'id', null,
        'seq', null,
        'total', v_order.total
      )
    end,
    'dining_room', (select r.name from public.dining_rooms r where r.id = v_order.dining_room_id),
    'waiter', (select p.full_name from public.profiles p where p.id = v_order.waiter_id),
    'checks_total', v_checks_count,
    'is_total', (p_check_id is null and v_checks_count > 1),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
               'qty', i.qty, 'item_name', i.item_name, 'variant_name', i.variant_name,
               'unit_price', i.unit_price, 'line_total', i.line_total, 'note', i.note
             ) order by i.client_created_at, i.created_at)
        from public.order_items i
       where (
         (p_check_id is not null and i.check_id = p_check_id) or
         (p_check_id is null and i.order_id = p_order_id)
       )
       and i.voided_at is null
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.get_order_bill(uuid, uuid) from public, anon;
grant execute on function public.get_order_bill(uuid, uuid) to authenticated;

notify pgrst, 'reload schema';

