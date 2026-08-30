import { Page, Section } from "@/components/layout/page";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoney } from "@/lib/money";
import { JornadaBars, RankedBars } from "@/modules/ventas/components/charts";
import { PaymentSplit, StatRow, StatTile } from "@/modules/ventas/components/figures";
import { AdminPageHeader } from "@/modules/admin/components/page-header";
import { RangePicker } from "@/modules/ventas/components/range-picker";
import { formatearMinutos } from "@/modules/ventas/format";
import {
  formatJornada,
  formatJornadaShort,
  getSalesByWaiter,
  getSalesSummary,
  getTableTime,
  listJornadas,
  resolveRange,
} from "@/modules/ventas/queries";

export const metadata = { title: "Ventas · Xeiva" };

/**
 * El tablero de ventas.
 *
 * ORDEN DE LECTURA, de arriba abajo: cuánto se vendió, cómo se repartió en el tiempo,
 * cómo pagaron, qué se vendió y quién lo vendió. Cada respuesta en su propio panel, y el
 * filtro de periodo UNA sola vez arriba —dentro del encabezado— porque alcanza a todo lo
 * de abajo. Un filtro por gráfico invita a comparar dos rangos distintos sin darse
 * cuenta.
 */
export default async function VentasPage({ searchParams }: PageProps<"/admin/ventas">) {
  const params = await searchParams;

  const jornadas = await listJornadas();
  const { from, to, preset } = resolveRange(jornadas, {
    desde: typeof params.desde === "string" ? params.desde : undefined,
    hasta: typeof params.hasta === "string" ? params.hasta : undefined,
    ultimas: typeof params.ultimas === "string" ? params.ultimas : undefined,
  });

  const [summary, byWaiter, tableTime] = await Promise.all([
    getSalesSummary(from, to),
    getSalesByWaiter(from, to),
    getTableTime(from, to),
  ]);

  const { totals, by_day, by_dining_room, top_items } = summary;
  // El promedio se calcula sobre el rango completo, no promediando los promedios
  // diarios: una jornada de 3 pedidos pesaría igual que una de 60.
  const avgTicket = totals.orders_count > 0 ? totals.gross_total / totals.orders_count : 0;

  // El RPC devuelve las jornadas de la más antigua a la más reciente; el gráfico las lee
  // en ese mismo orden, de izquierda a derecha.
  const chartData = by_day.map((day) => ({
    date: day.business_date,
    label: formatJornadaShort(day.business_date),
    total: Number(day.gross_total),
    orders: day.orders_count,
  }));

  return (
    <Page>
      <AdminPageHeader
        href="/admin/ventas"
        description={
          jornadas.length === 0
            ? "Todavía no hay jornadas con ventas cerradas."
            : `${formatJornada(from)} — ${formatJornada(to)}`
        }
      >
        {/* El filtro vive DENTRO del encabezado: es el control que manda sobre toda la
            pantalla, así que pertenece al bloque que la nombra. */}
        <RangePicker preset={preset} from={from} to={to} totalJornadas={jornadas.length} />
      </AdminPageHeader>

      {jornadas.length === 0 ? (
        <Section>
          <p className="text-muted-foreground py-10 text-center text-sm">
            Los reportes se construyen a partir de pedidos <strong>cerrados y pagados</strong>. En
            cuanto Caja cobre la primera mesa, aparecerán aquí.
          </p>
        </Section>
      ) : (
        <>
          <div className="aparecer" style={{ animationDelay: "40ms" }}>
            <StatRow>
              <StatTile label="Ventas" value={formatMoney(totals.gross_total)} emphasis />
              <StatTile label="Pedidos" value={String(totals.orders_count)} />
              <StatTile label="Ticket promedio" value={formatMoney(avgTicket)} />
              <StatTile
                label="Jornadas"
                value={String(by_day.length)}
                hint={by_day.length === 1 ? "una jornada" : "con ventas en el rango"}
              />
            </StatRow>
          </div>

          <Section
            className="aparecer"
            style={{ animationDelay: "100ms" }}
            label="Ventas por jornada"
            meta={`${by_day.length} ${by_day.length === 1 ? "día de servicio" : "días de servicio"}`}
          >
            <p className="text-muted-foreground -mt-1 text-xs">
              El restaurante abre domingos y festivos, así que las jornadas no son consecutivas.
            </p>

            <JornadaBars data={chartData} />

            {/* Vista de tabla: los mismos datos sin depender de leer un gráfico. */}
            <details className="group text-sm">
              <summary className="rotulo hover:text-foreground flex cursor-pointer list-none items-center gap-1.5 py-1 marker:content-none">
                Ver como tabla
                <span aria-hidden className="transition-transform duration-200 group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <div className="mt-3 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Jornada</TableHead>
                      <TableHead className="text-right">Pedidos</TableHead>
                      <TableHead className="text-right">Efectivo</TableHead>
                      <TableHead className="text-right">Transferencia</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {by_day.map((day) => (
                      <TableRow key={day.business_date}>
                        <TableCell className="capitalize">
                          {formatJornada(day.business_date)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {day.orders_count}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatMoney(day.cash_total)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatMoney(day.transfer_total)}
                        </TableCell>
                        <TableCell className="cifra text-right">
                          {formatMoney(day.gross_total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </details>
          </Section>

          <div className="aparecer grid gap-4 sm:gap-5 lg:grid-cols-2" style={{ animationDelay: "160ms" }}>
            <Section label="Cómo pagaron">
              <PaymentSplit
                cash={Number(totals.cash_total)}
                transfer={Number(totals.transfer_total)}
              />
            </Section>

            <Section label="Por salón" meta={`${by_dining_room.length}`}>
              <RankedBars
                data={by_dining_room.map((room) => ({
                  key: room.dining_room_name,
                  label: room.dining_room_name,
                  value: Number(room.total),
                  note: `${room.orders_count} pedidos`,
                }))}
              />
            </Section>
          </div>

          {/*
            * CUÁNTO DURAN LAS MESAS.
            *
            * MEDIANA Y NO PROMEDIO, y no es preferencia: con los datos de hoy el promedio
            * da 23 horas y la mediana 2 minutos, porque unos pocos pedidos quedaron
            * abiertos días enteros. El promedio describiría el olvido, no la mesa.
            *
            * Las mesas sin cerrar salen del cálculo pero NO se esconden: tienen su propia
            * cifra, porque son un problema de operación que hay que ver.
            */}
          <Section
            label="Tiempo de mesa"
            meta={
              tableTime.mesasMedidas === 0
                ? "sin datos"
                : `${tableTime.mesasMedidas} ${tableTime.mesasMedidas === 1 ? "mesa" : "mesas"}`
            }
            className="aparecer"
            style={{ animationDelay: "200ms" }}
            plano
          >
            {tableTime.mesasMedidas === 0 ? (
              <p className="text-muted-foreground py-4 text-center text-sm">
                Todavía no hay mesas cerradas en este rango.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                <StatRow>
                  <StatTile
                    label="Mesa típica"
                    value={formatearMinutos(tableTime.medianaMin)}
                    hint="la mitad dura menos que esto"
                    emphasis
                  />
                  <StatTile
                    label="Las más largas"
                    value={formatearMinutos(tableTime.p90Min)}
                    hint="9 de cada 10 no pasan de aquí"
                  />
                  <StatTile
                    label="Sin cerrar"
                    value={String(tableTime.mesasSinCerrar)}
                    hint={
                      tableTime.mesasSinCerrar === 0
                        ? "ninguna quedó abierta"
                        : "quedaron abiertas más de 6 h"
                    }
                  />
                </StatRow>

                {tableTime.mesasSinCerrar > 0 ? (
                  <p className="text-muted-foreground text-xs">
                    Una mesa abierta más de seis horas dura más que la jornada entera, así
                    que no se cerró al cobrar. No entra en las cifras de arriba —arrastraría
                    el resultado— pero conviene revisar por qué pasó.
                  </p>
                ) : null}

                {/* La tabla equivalente: el gráfico enriquece, nunca es la única forma de
                    leer un valor. */}
                <details className="text-sm">
                  <summary className="text-muted-foreground cursor-pointer">
                    Ver por jornada
                  </summary>
                  <Table className="mt-2">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Jornada</TableHead>
                        <TableHead className="text-right">Mesas</TableHead>
                        <TableHead className="text-right">Típica</TableHead>
                        <TableHead className="text-right">Las más largas</TableHead>
                        <TableHead className="text-right">Sin cerrar</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tableTime.porJornada.map((dia) => (
                        <TableRow key={dia.business_date}>
                          <TableCell className="capitalize">
                            {formatJornada(dia.business_date)}
                          </TableCell>
                          <TableCell className="text-right">{dia.mesas_medidas}</TableCell>
                          <TableCell className="text-right">
                            {formatearMinutos(dia.mediana_min)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatearMinutos(dia.p90_min)}
                          </TableCell>
                          <TableCell className="text-right">
                            {dia.mesas_sin_cerrar > 0 ? dia.mesas_sin_cerrar : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </details>
              </div>
            )}
          </Section>

          <Section
            label="Platos más vendidos"
            meta={`${top_items.length} en el rango`}
            className="aparecer"
            style={{ animationDelay: "220ms" }}
          >
            <RankedBars
              data={top_items.map((item) => ({
                key: `${item.item_name}-${item.variant_name ?? ""}`,
                label: item.item_name,
                sublabel: item.variant_name,
                value: Number(item.total),
                note: `${item.qty_sold} und.`,
              }))}
            />
          </Section>

          <Section label="Por mesero" className="aparecer" style={{ animationDelay: "280ms" }}>
            {byWaiter.length === 0 ? (
              <p className="text-muted-foreground py-4 text-center text-sm">
                Sin datos en este rango.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Mesero</TableHead>
                      <TableHead className="text-right">Pedidos</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {byWaiter.map((waiter) => (
                      <TableRow key={waiter.full_name}>
                        <TableCell className="font-semibold">{waiter.full_name}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {waiter.orders_count}
                        </TableCell>
                        <TableCell className="cifra text-right">
                          {formatMoney(waiter.total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Section>
        </>
      )}
    </Page>
  );
}
