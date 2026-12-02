import "server-only";

import { getServerClient } from "@/lib/supabase/server";

import {
  getTodayBogota,
  isSingleDayRange,
  isTodayRange,
  mediana,
  SIN_MESERO_KEY,
} from "./format";

export { getTodayBogota, isSingleDayRange, isTodayRange, SIN_MESERO_KEY };

/**
 * Consultas de ventas.
 *
 * El restaurante abre SOLO domingos y festivos, así que las jornadas son escasas e
 * irregulares. Todo aquí razona en "jornadas que existen", no en rangos de calendario:
 * un selector de fechas continuo mostraría cinco días vacíos por semana y un gráfico de
 * líneas dibujaría una pendiente atravesando días en que el local estuvo cerrado.
 */

export type SalesSummary = {
  from: string;
  to: string;
  totals: {
    orders_count: number;
    gross_total: number;
    cash_total: number;
    transfer_total: number;
  };
  by_day: {
    business_date: string;
    orders_count: number;
    gross_total: number;
    cash_total: number;
    transfer_total: number;
    avg_ticket: number;
  }[];
  by_dining_room: { dining_room_name: string; orders_count: number; total: number }[];
  top_items: {
    item_name: string;
    variant_name: string | null;
    qty_sold: number;
    total: number;
  }[];
};

export type WaiterSales = {
  waiter_id: string | null;
  full_name: string | null;
  orders_count: number;
  total: number;
};

export type WaiterOrderItem = {
  id: string;
  item_name: string;
  variant_name: string | null;
  qty: number;
  unit_price: number;
  line_total: number;
  note: string | null;
};

export type WaiterOrderDetail = {
  id: string;
  waiter_id: string | null;
  table_label: string;
  dining_room_name: string;
  opened_at: string;
  closed_at: string | null;
  total: number;
  note: string | null;
  items: WaiterOrderItem[];
};

/** Las jornadas con ventas, de la más reciente a la más antigua. */
export async function listJornadas(): Promise<string[]> {
  const supabase = await getServerClient();

  const { data, error } = await supabase
    .from("v_sales_daily")
    .select("business_date")
    .order("business_date", { ascending: false });

  if (error) throw new Error(`No se pudieron cargar las jornadas: ${error.message}`);
  return (data ?? []).map((row) => row.business_date!).filter(Boolean);
}

export async function getSalesSummary(from: string, to: string): Promise<SalesSummary> {
  const supabase = await getServerClient();

  const { data, error } = await supabase.rpc("sales_summary", { p_from: from, p_to: to });

  if (error) throw new Error(`No se pudieron cargar las ventas: ${error.message}`);
  return data as unknown as SalesSummary;
}

/**
 * Ventas por mesero. No viene en `sales_summary` porque no es parte del tablero
 * principal: es una consulta puntual, y la vista ya la resuelve.
 */
export async function getSalesByWaiter(from: string, to: string): Promise<WaiterSales[]> {
  const supabase = await getServerClient();

  const { data, error } = await supabase
    .from("v_sales_by_waiter")
    .select("waiter_id, full_name, orders_count, total")
    .gte("business_date", from)
    .lte("business_date", to);

  if (error) throw new Error(`No se pudieron cargar las ventas por mesero: ${error.message}`);

  // La vista devuelve una fila por jornada y mesero; aquí interesa el acumulado.
  const byWaiter = new Map<string, WaiterSales>();

  for (const row of data ?? []) {
    const key = row.waiter_id ?? SIN_MESERO_KEY;
    const current = byWaiter.get(key) ?? {
      waiter_id: row.waiter_id ?? null,
      full_name: row.full_name ?? "Sin mesero",
      orders_count: 0,
      total: 0,
    };
    current.orders_count += row.orders_count ?? 0;
    current.total += Number(row.total ?? 0);
    byWaiter.set(key, current);
  }

  return [...byWaiter.values()].sort((a, b) => b.total - a.total);
}

/**
 * Comandas cerradas y pagadas de una jornada puntual, agrupadas por `waiter_id`
 * (o `SIN_MESERO_KEY` cuando el pedido no tiene mesero asignado).
 *
 * Solo se consulta cuando el reporte está filtrado a un único día (`from === to`):
 * para rangos multi-día no se cargan los ítems de cada pedido.
 */
export async function getWaiterClosedOrdersForDate(
  businessDate: string,
): Promise<Record<string, WaiterOrderDetail[]>> {
  const supabase = await getServerClient();

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, waiter_id, table_label, opened_at, closed_at, total, note, dining_rooms(name), order_items(id, item_name, variant_name, qty, unit_price, line_total, note, voided_at, client_created_at)",
    )
    .eq("status", "cerrado")
    .eq("business_date", businessDate)
    .order("opened_at", { ascending: false });

  if (error) {
    throw new Error(`No se pudieron cargar las comandas por mesero: ${error.message}`);
  }

  const grouped: Record<string, WaiterOrderDetail[]> = {};

  for (const order of data ?? []) {
    const diningRoom = Array.isArray(order.dining_rooms)
      ? order.dining_rooms[0]
      : order.dining_rooms;

    const liveItems: WaiterOrderItem[] = (order.order_items ?? [])
      .filter((item) => item.voided_at === null)
      .sort((a, b) => a.client_created_at.localeCompare(b.client_created_at))
      .map((item) => ({
        id: item.id,
        item_name: item.item_name,
        variant_name: item.variant_name,
        qty: Number(item.qty),
        unit_price: Number(item.unit_price),
        line_total: Number(item.line_total ?? item.qty * item.unit_price),
        note: item.note,
      }));

    const detail: WaiterOrderDetail = {
      id: order.id,
      waiter_id: order.waiter_id ?? null,
      table_label: order.table_label,
      dining_room_name: diningRoom?.name ?? "Salón",
      opened_at: order.opened_at,
      closed_at: order.closed_at,
      total: Number(order.total ?? 0),
      note: order.note,
      items: liveItems,
    };

    const key = order.waiter_id ?? SIN_MESERO_KEY;
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(detail);
  }

  return grouped;
}

/**
 * Resuelve el rango a consultar a partir de los parámetros de la URL.
 *
 * Los presets se expresan en NÚMERO DE JORNADAS, no en días: "las últimas 4 jornadas"
 * es lo que un dueño de restaurante que abre domingos realmente quiere ver. Un "últimos
 * 30 días" traería cuatro domingos y veintiséis días vacíos.
 */
export function resolveRange(
  jornadas: string[],
  params: { desde?: string; hasta?: string; ultimas?: string },
): { from: string; to: string; preset: number | null } {
  if (params.desde && params.hasta) {
    return { from: params.desde, to: params.hasta, preset: null };
  }

  if (jornadas.length === 0) {
    const today = getTodayBogota();
    return { from: today, to: today, preset: null };
  }

  const requested = Number(params.ultimas ?? 4);
  const count = Number.isFinite(requested) && requested > 0 ? requested : 4;
  const slice = jornadas.slice(0, count);

  return {
    from: slice[slice.length - 1],
    to: slice[0],
    preset: count,
  };
}

/** `2026-08-14` → `domingo, 14 de agosto` */
export function formatJornada(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function formatJornadaShort(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
  });
}

export type AdminOverview = {
  rooms: number;
  tables: number;
  menuItems: number;
  waiters: number;
  lastJornada: { date: string; total: number; orders: number } | null;
};

/**
 * Las cifras de la portada del admin.
 *
 * Se piden con `head: true` y `count: "exact"`: Postgres devuelve el conteo sin mandar
 * una sola fila. La portada solo necesita saber "cuántos hay", no cuáles son.
 *
 * Todo va en un `Promise.all`: son cinco consultas independientes y encadenarlas
 * multiplicaría por cinco la espera sobre un WiFi que ya es malo.
 */
export async function getAdminOverview(): Promise<AdminOverview> {
  const supabase = await getServerClient();

  const [rooms, tables, menuItems, waiters, lastDay] = await Promise.all([
    supabase.from("dining_rooms").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("tables").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("menu_items").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "mesero")
      .eq("is_active", true),
    supabase
      .from("v_sales_daily")
      .select("business_date, gross_total, orders_count")
      .order("business_date", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    rooms: rooms.count ?? 0,
    tables: tables.count ?? 0,
    menuItems: menuItems.count ?? 0,
    waiters: waiters.count ?? 0,
    // Un error aquí no debe tumbar la portada: se muestra sin la cifra y ya.
    lastJornada: lastDay.data?.business_date
      ? {
          date: lastDay.data.business_date,
          total: Number(lastDay.data.gross_total ?? 0),
          orders: Number(lastDay.data.orders_count ?? 0),
        }
      : null,
  };
}

export type TableTimeDay = {
  business_date: string;
  mesas_medidas: number;
  mesas_sin_cerrar: number;
  mediana_min: number | null;
  p90_min: number | null;
};

export type TableTime = {
  porJornada: TableTimeDay[];
  /** Mediana de las medianas diarias: la jornada típica, no el pedido típico. */
  medianaMin: number | null;
  p90Min: number | null;
  mesasMedidas: number;
  mesasSinCerrar: number;
};

/**
 * Cuánto duran las mesas en un rango de jornadas.
 *
 * MEDIANA Y NO PROMEDIO. Con los datos reales de hoy el promedio da 23 horas y la mediana
 * 2 minutos: cuatro pedidos que nadie cerró arrastran el promedio a un número que no
 * describe a ninguna mesa. La vista ya excluye del cálculo las que pasan de seis horas
 * —más que la jornada completa— y las cuenta aparte, porque son un problema de operación
 * que el dueño necesita ver, no ruido que haya que esconder.
 */
export async function getTableTime(from: string, to: string): Promise<TableTime> {
  const supabase = await getServerClient();

  const { data, error } = await supabase
    .from("v_table_time_daily")
    .select("business_date, mesas_medidas, mesas_sin_cerrar, mediana_min, p90_min")
    .gte("business_date", from)
    .lte("business_date", to)
    .order("business_date", { ascending: true });

  if (error) throw new Error(`No se pudo cargar el tiempo de mesa: ${error.message}`);

  const porJornada: TableTimeDay[] = (data ?? []).map((row) => ({
    business_date: row.business_date!,
    mesas_medidas: Number(row.mesas_medidas ?? 0),
    mesas_sin_cerrar: Number(row.mesas_sin_cerrar ?? 0),
    mediana_min: row.mediana_min === null ? null : Number(row.mediana_min),
    p90_min: row.p90_min === null ? null : Number(row.p90_min),
  }));

  /*
   * La cifra del rango es la mediana de las MEDIANAS diarias, no la de todos los pedidos
   * juntos. Así una jornada de sesenta mesas no ahoga a una de ocho: la pregunta del
   * dueño es "cómo es un domingo normal", y cada domingo pesa lo mismo.
   */
  const medianas = porJornada.map((d) => d.mediana_min).filter((n): n is number => n !== null);
  const p90s = porJornada.map((d) => d.p90_min).filter((n): n is number => n !== null);

  return {
    porJornada,
    medianaMin: mediana(medianas),
    p90Min: mediana(p90s),
    mesasMedidas: porJornada.reduce((n, d) => n + d.mesas_medidas, 0),
    mesasSinCerrar: porJornada.reduce((n, d) => n + d.mesas_sin_cerrar, 0),
  };
}
