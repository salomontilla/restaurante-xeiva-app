"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Icono } from "@/components/ui/icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoney } from "@/lib/money";
import { unifyItems } from "@/modules/pedidos/unify-items";

import { SIN_MESERO_KEY } from "../format";
import type { WaiterOrderDetail, WaiterSales } from "../queries";

export type JornadaOption = {
  date: string;
  label: string;
};

const bogotaTimeFormatter = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function formatTimeBogota(iso: string): string {
  return bogotaTimeFormatter.format(new Date(iso));
}

function formatOrderSchedule(openedAt: string, closedAt: string | null): string {
  const opened = formatTimeBogota(openedAt);
  if (!closedAt) return opened;

  const closed = formatTimeBogota(closedAt);
  return opened === closed ? opened : `${opened} – ${closed}`;
}

function capitalize(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function WaiterSalesTable({
  waiters,
  selectedDate,
  selectedDateLabel,
  jornadas,
  ordersByWaiter,
}: {
  waiters: WaiterSales[];
  selectedDate: string | null;
  selectedDateLabel?: string;
  jornadas: JornadaOption[];
  ordersByWaiter?: Record<string, WaiterOrderDetail[]>;
}) {
  const router = useRouter();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const isSingleDay = selectedDate !== null;
  const formattedSelectedDate = selectedDateLabel
    ? capitalize(selectedDateLabel)
    : (selectedDate ?? "");

  const selectItems: Record<string, string> = {};
  for (const jornada of jornadas) {
    selectItems[jornada.date] = capitalize(jornada.label);
  }
  if (selectedDate && formattedSelectedDate && !selectItems[selectedDate]) {
    selectItems[selectedDate] = formattedSelectedDate;
  }

  const selectedWaiter =
    isSingleDay && selectedKey
      ? (waiters.find((w) => (w.waiter_id ?? SIN_MESERO_KEY) === selectedKey) ?? null)
      : null;
  const waiterOrders = isSingleDay && selectedKey ? (ordersByWaiter?.[selectedKey] ?? []) : [];

  function handleSelectJornada(date: string | null) {
    if (!date || date === selectedDate) return;
    setSelectedKey(null);
    router.push(`/admin/ventas?desde=${date}&hasta=${date}`, { scroll: false });
  }

  return (
    <>
      <div className="-mt-1 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-xs leading-relaxed">
          {isSingleDay ? (
            <>
              Toca o haz clic en un mesero para ver sus comandas cerradas ·{" "}
              <span className="text-foreground font-medium">{formattedSelectedDate}</span>.
            </>
          ) : (
            "Elige un día para consultar las comandas cerradas de cada mesero."
          )}
        </p>

        {jornadas.length > 0 ? (
          <div className="w-full sm:w-auto">
            <Select
              items={selectItems}
              value={selectedDate}
              onValueChange={handleSelectJornada}
            >
              <SelectTrigger
                size="sm"
                aria-label="Seleccionar jornada para ver comandas"
                className="w-full sm:w-auto sm:min-w-60"
              >
                <SelectValue placeholder="Ver comandas de un día…" />
              </SelectTrigger>
              <SelectContent align="end">
                {jornadas.map((jornada) => (
                  <SelectItem key={jornada.date} value={jornada.date}>
                    {capitalize(jornada.label)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>

      {waiters.length === 0 ? (
        <p className="text-muted-foreground py-4 text-center text-sm">Sin datos en este rango.</p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mesero</TableHead>
                <TableHead className="text-right">Pedidos</TableHead>
                <TableHead className="text-right">Total</TableHead>
                {isSingleDay ? (
                  <TableHead className="w-[1%] text-right">
                    <span className="sr-only">Comandas</span>
                  </TableHead>
                ) : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {waiters.map((waiter) => {
                const rowKey = waiter.waiter_id ?? SIN_MESERO_KEY;
                const waiterName = waiter.full_name ?? "Sin mesero";

                return (
                  <TableRow
                    key={rowKey}
                    interactive={isSingleDay}
                    onClick={isSingleDay ? () => setSelectedKey(rowKey) : undefined}
                  >
                    <TableCell className="font-semibold">{waiterName}</TableCell>
                    <TableCell className="text-right tabular-nums">{waiter.orders_count}</TableCell>
                    <TableCell className="cifra text-right">{formatMoney(waiter.total)}</TableCell>
                    {isSingleDay ? (
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          className="text-muted-foreground hover:text-foreground"
                          onClick={(event) => {
                            event.stopPropagation();
                            setSelectedKey(rowKey);
                          }}
                        >
                          <Icono nombre="pedido" />
                          Ver comandas
                          <Icono nombre="adelante" tamano="0.75em" />
                        </Button>
                      </TableCell>
                    ) : null}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {isSingleDay ? (
        <Dialog
          open={selectedWaiter !== null}
          onOpenChange={(open) => {
            if (!open) setSelectedKey(null);
          }}
        >
          <DialogContent className="flex max-h-[88vh] flex-col overflow-hidden sm:max-w-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Icono nombre="pedido" className="text-[var(--marca-600)]" />
                <span>{selectedWaiter?.full_name ?? "Sin mesero"}</span>
              </DialogTitle>
              <DialogDescription>
                {formattedSelectedDate} · {waiterOrders.length}{" "}
                {waiterOrders.length === 1 ? "comanda cerrada" : "comandas cerradas"} ·{" "}
                <span className="cifra text-foreground">
                  {formatMoney(selectedWaiter?.total ?? 0)}
                </span>
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
              {waiterOrders.length === 0 ? (
                <p className="text-muted-foreground py-8 text-center text-sm">
                  No hay comandas cerradas registradas en esta jornada para este mesero.
                </p>
              ) : (
                waiterOrders.map((order) => {
                  const unifiedItems = unifyItems(order.items);
                  const orderNote = order.note?.trim();

                  return (
                    <article key={order.id} className="hundido flex flex-col gap-3 p-4">
                      <header className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <h3 className="font-heading text-base font-bold">
                              Mesa {order.table_label}
                            </h3>
                            <span className="text-muted-foreground text-xs font-medium">
                              {order.dining_room_name}
                            </span>
                          </div>
                          <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs">
                            <Icono nombre="reloj" tamano="0.95em" />
                            <span>{formatOrderSchedule(order.opened_at, order.closed_at)}</span>
                          </p>
                        </div>

                        <span className="cifra shrink-0 text-base">{formatMoney(order.total)}</span>
                      </header>

                      {orderNote ? (
                        <div className="bg-warning-surface text-warning flex items-start gap-1.5 rounded-[var(--r-xs)] px-3 py-2 text-xs font-medium">
                          <Icono nombre="nota" tamano="1em" className="mt-0.5 shrink-0" />
                          <span className="leading-snug">{orderNote}</span>
                        </div>
                      ) : null}

                      {unifiedItems.length === 0 ? (
                        <p className="text-muted-foreground border-border/60 border-t pt-2 text-xs">
                          Sin platos registrados.
                        </p>
                      ) : (
                        <ul className="border-border/60 divide-border/50 divide-y border-t pt-1">
                          {unifiedItems.map((item) => {
                            const itemNote = item.note?.trim();

                            return (
                              <li
                                key={item.id}
                                className="flex items-start justify-between gap-3 py-2 text-sm last:pb-0"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="leading-snug">
                                    <span className="cifra mr-1.5 text-[var(--marca-700)]">
                                      {item.qty}×
                                    </span>
                                    <span className="text-foreground font-medium">
                                      {item.item_name}
                                    </span>
                                    {item.variant_name ? (
                                      <span className="text-muted-foreground ml-1.5 text-xs">
                                        ({item.variant_name})
                                      </span>
                                    ) : null}
                                  </div>

                                  {itemNote ? (
                                    <p className="text-warning mt-1 flex items-start gap-1 text-xs font-medium">
                                      <Icono
                                        nombre="nota"
                                        tamano="0.95em"
                                        className="mt-0.5 shrink-0"
                                      />
                                      <span className="leading-snug">{itemNote}</span>
                                    </p>
                                  ) : null}
                                </div>

                                <span className="cifra text-muted-foreground shrink-0 text-sm">
                                  {formatMoney(item.line_total)}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </article>
                  );
                })
              )}
            </div>

            <DialogFooter showCloseButton />
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  );
}
