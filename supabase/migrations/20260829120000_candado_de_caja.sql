-- Sin caja abierta no se empieza a atender.
--
-- El problema real: un martes cualquiera, un mesero entra a la app y se pone a tomar
-- mesas por molestar. El restaurante abre solo domingos y festivos, así que "hay turno"
-- es un hecho que ya existe en el sistema — una sesión de caja abierta— y no se estaba
-- usando para nada más.
--
-- EL CANDADO VA EN TOMAR LA MESA, NO EN ENVIAR PLATOS. Es la decisión que define esta
-- función. Si también bloqueara `submit_order`, este escenario dejaría comida servida
-- sin poder registrar: Caja cierra el arqueo a las 5:00 con dos mesas todavía comiendo,
-- el mesero manda la última ronda y el sistema la rechaza. La comida ya está en la mesa;
-- impedir que se registre no la devuelve al plato, solo hace que se cobre mal o no se
-- cobre. Bloquear la ENTRADA basta: sin caja abierta no arranca ninguna mesa nueva, y
-- lo que arrancó legítimamente termina en paz.

-- -----------------------------------------------------------------------------
-- caja_esta_abierta · el booleano que el mesero sí puede ver
-- -----------------------------------------------------------------------------
-- `cash_sessions` está cerrada a caja y admin (política `cash_sessions_select`), y con
-- razón: lleva base, conteos y descuadres, que no son asunto del mesero. Pero el mesero
-- SÍ necesita saber si ya empezó el turno, y eso es un solo booleano que no filtra nada.
--
-- `security definer` para poder mirar la tabla saltándose la RLS, devolviendo únicamente
-- ese booleano. Se concede a cualquier miembro del personal.
create or replace function public.caja_esta_abierta()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (select 1 from public.cash_sessions where closed_at is null);
$$;

revoke all on function public.caja_esta_abierta() from public;
grant execute on function public.caja_esta_abierta() to authenticated;


-- -----------------------------------------------------------------------------
-- claim_table · con el candado
-- -----------------------------------------------------------------------------
create or replace function public.claim_table(p_table_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_role  public.user_role := public.app_role();
  v_rows  int;
  v_owner uuid;
begin
  if not public.is_staff() then
    return jsonb_build_object('ok', false, 'code', 'FORBIDDEN');
  end if;

  /*
   * El candado. Va en el SERVIDOR y no en la pantalla porque la pantalla se puede
   * saltar: aquí es donde una regla es de verdad una regla.
   *
   * Solo aplica al MESERO. Caja y Admin conservan el paso — Caja necesita poder tocar
   * una mesa para arreglar un enredo aunque el arqueo ya esté cerrado, y bloquearla la
   * dejaría sin salida justo cuando hay que resolver algo.
   */
  if v_role = 'mesero'
     and not exists (select 1 from public.cash_sessions where closed_at is null) then
    return jsonb_build_object('ok', false, 'code', 'CAJA_CERRADA');
  end if;

  update public.tables
     set assigned_waiter_id = v_uid
   where id = p_table_id
     and is_active
     and assigned_waiter_id is null;

  get diagnostics v_rows = row_count;

  if v_rows = 0 then
    select assigned_waiter_id into v_owner from public.tables where id = p_table_id and is_active;

    if not found then
      return jsonb_build_object('ok', false, 'code', 'NOT_FOUND');
    end if;
    -- Reintento del propio mesero: idempotente, no es un error.
    if v_owner <> v_uid then
      return jsonb_build_object('ok', false, 'code', 'TABLE_TAKEN', 'owner_id', v_owner);
    end if;
  end if;

  return jsonb_build_object(
    'ok', true, 'code', null,
    'table', (select to_jsonb(t) from public.tables t where t.id = p_table_id)
  );
end;
$$;
