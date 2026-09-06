"use client";

import { PageHead, Pildora, Section, Volver } from "@/components/layout/page";
import { Icono } from "@/components/ui/icon";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";

import { changeItemNote, changeItemQty, deleteItem, voidItem } from "../caja-actions";
import { useOrderDetail, type OrderCheckRow, type OrderItemRow, type OrderRow } from "../use-order";
import { CobrarDialog } from "@/modules/pagos/components/cobrar-dialog";
import { AddItemsDialog } from "./add-items-dialog";
import { NoteDialog } from "./note-dialog";

/**
 * Detalle de una mesa desde Caja.
 *
 * Las dos reglas del dominio que gobiernan esta pantalla:
 *
 *   · Una línea que AÚN NO se imprimió se puede editar y borrar: no ha salido de aquí.
 *   · Una línea YA IMPRESA está en Cocina. No se borra, se ANULA: deja de cobrarse pero
 *     queda registrada, porque esa comida se preparó.
 */
export function OrderDetail({ tableId }: { tableId: string }) {
  const router = useRouter();
  const { detail, error, refetch } = useOrderDetail(tableId);
  const [busy, setBusy] = useState<string | null>(null);
  const [cobrarOpen, setCobrarOpen] = useState(false);
  const [justClosedCheckId, setJustClosedCheckId] = useState<string | null>(null);

  const [prevTableId, setPrevTableId] = useState(tableId);
  const [lastData, setLastData] = useState<{
    order: OrderRow | null;
    checks: OrderCheckRow[];
    items: OrderItemRow[];
  }>({ order: null, checks: [], items: [] });

  if (tableId !== prevTableId) {
    setPrevTableId(tableId);
    setJustClosedCheckId(null);
    setCobrarOpen(false);
    setLastData({ order: null, checks: [], items: [] });
  } else if (detail?.order && detail.order !== lastData.order) {
    setLastData({
      order: detail.order,
      checks: detail.checks,
      items: detail.items,
    });
  }

  if (detail === null) {
    return <p className="text-muted-foreground p-4 text-sm">Cargando mesa…</p>;
  }

  const { table } = detail;
  const order = detail.order;
  const items = detail.items;
  const checks = detail.checks;

  const activeOrder = order ?? lastData.order;
  const activeChecks = order ? checks : lastData.checks;
  const activeItems = order ? items : lastData.items;

  const live = items.filter((item) => item.voided_at === null);
  const voided = items.filter((item) => item.voided_at !== null);
  const unprinted = live.filter((item) => item.printed_at === null);

  async function run(key: string, action: () => Promise<{ ok: boolean; message?: string }>) {
    setBusy(key);
    const result = await action();
    setBusy(null);

    if (!result.ok) toast.error(result.message ?? "No se pudo completar la operación.");
    await refetch();
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHead
        back={<Volver href="/caja">Mesas</Volver>}
        title={`Mesa ${table?.table_label ?? "—"}`}
        icono="pedido"
        meta={
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{table?.dining_room_name}</span>
            <span aria-hidden className="text-muted-foreground/40">·</span>
            <span>
              {table?.assigned_waiter_name
                ? `Atiende ${table.assigned_waiter_name}`
                : "Sin mesero"}
            </span>
            {checks.length > 1 ? <Pildora>{checks.length} cuentas</Pildora> : null}
          </span>
        }
        action={
          order ? (
            <span className="tarjeta flex flex-col items-end px-4 py-2">
              <span className="rotulo">Total</span>
              <span className="cifra-titular text-xl">{formatMoney(order.total)}</span>
            </span>
          ) : undefined
        }
      />

      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}

      {justClosedCheckId ? (
        <Card className="border-success/40 bg-success-surface">
          <CardHeader>
            <CardTitle className="text-success flex items-center gap-2 text-base font-bold">
              <Icono nombre="listo" tamano="1.35rem" />
              Mesa {table?.table_label ?? "—"} cobrada y liberada
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-muted-foreground text-sm">
              ¿El cliente quiere el recibo? Se puede imprimir ahora o después: queda disponible
              mientras exista la venta.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                className="h-12"
                render={<Link href={`/imprimir/recibo/${justClosedCheckId}`} />}
              >
                <Icono nombre="imprimir" />
                Imprimir recibo
              </Button>
              <Button
                variant="outline"
                className="h-12"
                onClick={() => {
                  setJustClosedCheckId(null);
                  router.push("/caja");
                }}
              >
                Volver a las mesas
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : !order ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 py-8">
            <p className="text-muted-foreground text-sm">
              Esta mesa está libre. Puedes abrirle un pedido desde aquí si el cliente pide
              en la barra.
            </p>
            <AddItemsDialog tableId={tableId} orderId={null} onDone={() => void refetch()} />
          </CardContent>
        </Card>
      ) : null}

      {order ? (
        <>
          {/* Lo pendiente de imprimir va primero: es lo que Cocina está esperando. */}
          {unprinted.length > 0 ? (
            <Card className="border-warning">
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                <span className="text-sm font-medium">
                  {unprinted.length} línea(s) sin llevar a Cocina
                </span>
                <Button render={<Link href={`/imprimir/comanda/${order.id}`} />}>
                  <Icono nombre="imprimir" />
                  {order.printed_at ? "Imprimir adición" : "Imprimir comanda"}
                </Button>
              </CardContent>
            </Card>
          ) : null}

          <Section
            label="Lo pedido"
            meta={`${live.length} ${live.length === 1 ? "línea" : "líneas"}`}
          >
          <ul className="flex flex-col gap-2">
            {live.map((item) => (
              <li
                key={item.id}
                className={cn(
                  "hundido flex items-center gap-3 p-3",
                  item.printed_at === null &&
                    "border-[var(--marca-300)] border border-dashed bg-transparent",
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {item.item_name}
                    {item.variant_name ? (
                      <span className="text-muted-foreground"> · {item.variant_name}</span>
                    ) : null}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {formatMoney(item.unit_price)} c/u
                    {item.printed_at ? " · en cocina" : " · sin imprimir"}
                  </p>
                  {item.note ? <p className="text-xs italic">“{item.note}”</p> : null}
                  {item.printed_at === null ? (
                    <NoteDialog
                      itemName={item.item_name}
                      note={item.note}
                      triggerLabel={item.note ? "Cambiar nota" : "Nota"}
                      onSave={(note) =>
                        run(`nota-${item.id}`, () => changeItemNote(item.id, note))
                      }
                    />
                  ) : null}
                </div>

                {item.printed_at === null ? (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-9"
                      aria-label="Quitar uno"
                      disabled={busy === item.id}
                      onClick={() =>
                        void run(item.id, () => changeItemQty(item.id, item.qty - 1))
                      }
                    >
                      <Icono nombre={item.qty === 1 ? "eliminar" : "menos"} />
                    </Button>
                    <span className="w-7 text-center font-semibold">{item.qty}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-9"
                      aria-label="Agregar uno"
                      disabled={busy === item.id}
                      onClick={() =>
                        void run(item.id, () => changeItemQty(item.id, item.qty + 1))
                      }
                    >
                      <Icono nombre="mas" />
                    </Button>
                  </div>
                ) : (
                  <span className="w-7 text-center font-semibold">{item.qty}</span>
                )}

                <span className="w-24 shrink-0 text-right font-medium tabular-nums">
                  {formatMoney(item.line_total)}
                </span>

                {item.printed_at ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busy === item.id}
                    onClick={() => void run(item.id, () => voidItem(item.id))}
                  >
                    Anular
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busy === item.id}
                    onClick={() => void run(item.id, () => deleteItem(item.id))}
                  >
                    Quitar
                  </Button>
                )}
              </li>
            ))}
          </ul>

          {live.length === 0 ? (
            <p className="text-muted-foreground text-sm">Este pedido no tiene líneas.</p>
          ) : null}

          {voided.length > 0 ? (
            <details className="text-muted-foreground text-sm">
              <summary className="cursor-pointer">{voided.length} línea(s) anuladas</summary>
              <ul className="mt-2 flex flex-col gap-1">
                {voided.map((item) => (
                  <li key={item.id} className="flex justify-between gap-2 line-through">
                    <span>
                      {item.qty} × {item.item_name}
                    </span>
                    <span className="tabular-nums">{formatMoney(item.line_total)}</span>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          </Section>

          <div className="panel flex flex-wrap items-center justify-between gap-3">
            <AddItemsDialog
              tableId={tableId}
              orderId={order.id}
              onDone={() => void refetch()}
            />

            <div className="flex items-center gap-2">
              {order.printed_at ? (
                <Button
                  variant="outline"
                  className="h-12"
                  render={<Link href={`/imprimir/comanda/${order.id}?todo=1`} />}
                >
                  <Icono nombre="imprimir" />
                  Reimprimir todo
                </Button>
              ) : null}

              {checks.length > 1 ? (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="outline"
                        className="h-12"
                        disabled={live.length === 0}
                      >
                        <Icono nombre="imprimir" />
                        Imprimir cuenta
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end" className="min-w-48">
                    <DropdownMenuItem render={<Link href={`/imprimir/cuenta/${order.id}`} />}>
                      Cuenta Total ({formatMoney(order.total)})
                    </DropdownMenuItem>
                    {checks.map((c) => (
                      <DropdownMenuItem
                        key={c.id}
                        render={<Link href={`/imprimir/cuenta/${order.id}?checkId=${c.id}`} />}
                      >
                        Cuenta {c.seq} ({formatMoney(c.total)})
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  variant="outline"
                  className="h-12"
                  disabled={live.length === 0}
                  render={<Link href={`/imprimir/cuenta/${order.id}`} />}
                >
                  <Icono nombre="imprimir" />
                  Imprimir cuenta
                </Button>
              )}

              <Button
                className="h-12"
                disabled={live.length === 0}
                onClick={() => setCobrarOpen(true)}
              >
                <Icono nombre="cobrar" />
                Cobrar {formatMoney(order.total)}
              </Button>
            </div>
          </div>
        </>
      ) : null}

      {activeOrder ? (
        <CobrarDialog
          open={cobrarOpen}
          onOpenChange={(next) => {
            setCobrarOpen(next);
            if (!next && justClosedCheckId) {
              router.push("/caja");
            }
          }}
          tableId={tableId}
          tableLabel={table?.table_label ?? "—"}
          diningRoomName={table?.dining_room_name}
          orderId={activeOrder.id}
          orderTotal={Number(activeOrder.total)}
          items={activeItems}
          checks={activeChecks}
          onOrderClosed={(checkId) => {
            setJustClosedCheckId(checkId);
          }}
          onDone={() => void refetch()}
        />
      ) : null}
    </div>
  );
}
