-- Incluir la nota de cada línea en el resultado de get_receipt
-- Permite que la pantalla de impresión del recibo distinga platos limpios
-- para unificarlos (x2) y conserve en líneas separadas los platos con observaciones.

create or replace function public.get_receipt(p_check_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_check public.order_checks;
  v_order public.orders;
begin
  if not public.is_caja_or_admin() then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN');
  end if;

  select * into v_check from public.order_checks where id = p_check_id;
  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND');
  end if;
  select * into v_order from public.orders where id = v_check.order_id;

  return jsonb_build_object(
    'ok', true, 'code', null,
    'restaurant', (select to_jsonb(s) from public.restaurant_settings s where s.id),
    'order', to_jsonb(v_order),
    'check', to_jsonb(v_check),
    'dining_room', (select r.name from public.dining_rooms r where r.id = v_order.dining_room_id),
    'waiter', (select p.full_name from public.profiles p where p.id = v_order.waiter_id),
    'checks_total', (select count(*) from public.order_checks c where c.order_id = v_order.id),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
               'qty', i.qty, 'item_name', i.item_name, 'variant_name', i.variant_name,
               'unit_price', i.unit_price, 'line_total', i.line_total, 'note', i.note
             ) order by i.client_created_at, i.created_at)
        from public.order_items i
       where i.check_id = p_check_id and i.voided_at is null
    ), '[]'::jsonb),
    'payments', coalesce((
      select jsonb_agg(jsonb_build_object(
               'method', pm.method, 'amount', pm.amount,
               'tendered', pm.tendered, 'reference', pm.reference,
               'change', case when pm.tendered is not null then pm.tendered - pm.amount end
             ) order by pm.created_at)
        from public.payments pm where pm.check_id = p_check_id
    ), '[]'::jsonb)
  );
end;
$$;
