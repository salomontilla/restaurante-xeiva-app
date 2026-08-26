"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { Clock, Lock, Printer, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { db, type CachedTable, type Draft } from "@/modules/offline/db";
import { useOffline } from "@/modules/offline/offline-provider";
import { claimTable } from "@/modules/salones-mesas/claim";
import { RoomSection, RoomTag } from "@/modules/salones-mesas/components/room-section";
import { tableCardClasses, type MeseroTableState } from "@/modules/salones-mesas/table-state";

function stateOf(table: CachedTable, waiterId: string): MeseroTableState {
  if (table.assignedWaiterId === waiterId) return "mia";
  if (table.assignedWaiterId || table.openOrderId) return "ajena";
  return "libre";
}

/**
 * Las mesas del restaurante, agrupadas por salón.
 *
 * Tres estados con lectura distinta a un metro de distancia, porque el mesero mira esto
 * de pie y con prisa:
 *   · mía     → puede pedir      (rojo, el color de la marca)
 *   · libre   → puede tomarla    (verde, necesita señal)
 *   · ajena   → la ve, no la toca (rojo apagado, con candado)
 *
 * Sobre la mesa propia se muestra ADEMÁS en qué punto va el pedido —por enviar, en Caja,
 * en cocina— porque hasta ahora el mesero tenía que abrir la mesa para saberlo, y lo que
 * quiere saber de un vistazo es justamente si su comida ya arrancó.
 *
 * Se lee de IndexedDB, así que funciona sin señal con lo último que se alcanzó a traer.
 */
export function TablesScreen({
  waiterId,
  onOpenTable,
}: {
  waiterId: string;
  onOpenTable: (table: CachedTable) => void;
}) {
  const { status, refresh } = useOffline();
  const [claiming, setClaiming] = useState<string | null>(null);

  const tables = useLiveQuery(() => db.myTables.toArray(), [], undefined);

  // Los borradores locales son los que saben qué falta por enviar: esa información no
  // existe en el servidor todavía, justamente porque no se ha enviado.
  const drafts = useLiveQuery(() => db.drafts.toArray(), [], undefined);

  if (tables === undefined) {
    return <p className="text-muted-foreground p-4 text-sm">Cargando mesas…</p>;
  }

  if (tables.length === 0) {
    return (
      <div className="flex flex-col gap-3 p-4">
        <p className="text-muted-foreground text-sm">
          No hay mesas guardadas en este celular todavía.
        </p>
        <button
          type="button"
          onClick={() => void refresh()}
          className="text-primary self-start text-sm underline"
        >
          Reintentar
        </button>
      </div>
    );
  }

  const rooms = [...new Map(tables.map((t) => [t.roomId, t])).values()].sort(
    (a, b) => a.roomSortOrder - b.roomSortOrder || a.roomName.localeCompare(b.roomName),
  );

  async function onTableClick(table: CachedTable) {
    const state = stateOf(table, waiterId);

    if (state === "mia") return onOpenTable(table);

    if (state === "ajena") {
      toast.info(
        table.assignedWaiterName
          ? `${table.roomName} · Mesa ${table.tableLabel} la está atendiendo ${table.assignedWaiterName}.`
          : `${table.roomName} · Mesa ${table.tableLabel} ya tiene un pedido abierto.`,
      );
      return;
    }

    // Tomar una mesa es lo único que exige conexión: dos meseros sin señal no pueden
    // resolver entre sí quién se quedó con ella.
    if (status === "offline") {
      toast.error("Sin conexión: no puedes tomar mesas nuevas hasta que vuelva la señal.");
      return;
    }

    setClaiming(table.tableId);
    const result = await claimTable(table.tableId);
    setClaiming(null);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    onOpenTable({ ...table, assignedWaiterId: waiterId });
  }

  const misMesas = tables.filter((t) => t.assignedWaiterId === waiterId).length;

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="text-muted-foreground">
          {misMesas === 0
            ? "No tienes mesas abiertas"
            : misMesas === 1
              ? "Tienes 1 mesa abierta"
              : `Tienes ${misMesas} mesas abiertas`}
        </span>
        <span className="text-muted-foreground ml-auto flex items-center gap-3">
          <LegendDot className="border-success/50 bg-success/20">Libre</LegendDot>
          <LegendDot className="border-primary bg-primary/20">Mía</LegendDot>
          <LegendDot className="border-primary/25 bg-primary/[0.04]">Ocupada</LegendDot>
        </span>
      </div>

      {rooms.map((room) => {
        const roomTables = tables
          .filter((t) => t.roomId === room.roomId)
          .sort((a, b) => a.sortOrder - b.sortOrder || a.tableLabel.localeCompare(b.tableLabel));

        return (
          <RoomSection key={room.roomId} roomId={room.roomId} name={room.roomName}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {roomTables.map((table) => {
                const state = stateOf(table, waiterId);
                const draft = drafts?.find((d) => d.tableId === table.tableId && !d.closed);

                return (
                  <li key={table.tableId}>
                    <button
                      type="button"
                      onClick={() => void onTableClick(table)}
                      disabled={claiming === table.tableId}
                      /* min-h-24: objetivo táctil grande, para usar de pie y con prisa. */
                      className={cn(
                        "flex min-h-24 w-full flex-col items-start justify-between gap-1 rounded-lg border-2 p-3 text-left transition-colors disabled:opacity-60",
                        tableCardClasses(state, state !== "ajena"),
                      )}
                    >
                      <span className="flex w-full flex-col gap-0.5">
                        {/* El salón va ARRIBA del número: se lee antes de tocar. */}
                        <span className="flex items-start justify-between gap-1">
                          <RoomTag roomId={table.roomId} name={table.roomName} />
                          {state === "ajena" ? (
                            <Lock className="size-3.5 shrink-0 opacity-60" />
                          ) : null}
                        </span>
                        <span className="text-lg font-semibold">{table.tableLabel}</span>
                      </span>

                      {state === "mia" ? (
                        <span className="flex flex-col items-start gap-1">
                          <OrderProgress draft={draft} />
                          {table.openOrderTotal ? (
                            <span className="cifra text-sm">
                              {formatMoney(table.openOrderTotal)}
                            </span>
                          ) : null}
                        </span>
                      ) : null}

                      {state === "ajena" ? (
                        <span className="truncate text-xs">
                          {table.assignedWaiterName ?? "Ocupada"}
                        </span>
                      ) : null}

                      {state === "libre" ? (
                        <span className="text-success text-xs font-medium">
                          {claiming === table.tableId ? "Tomando…" : "Libre"}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </RoomSection>
        );
      })}
    </div>
  );
}

function LegendDot({ className, children }: { className: string; children: string }) {
  return (
    <span className="flex items-center gap-1">
      <span aria-hidden className={cn("size-2.5 rounded border-2", className)} />
      {children}
    </span>
  );
}

/**
 * En qué punto va el pedido de esta mesa.
 *
 * Son tres hechos distintos y el mesero los confunde si no se nombran aparte:
 *   · por enviar → lo escribió pero todavía no salió del celular
 *   · en Caja    → llegó, pero Caja aún no lo imprimió (Cocina NO lo sabe)
 *   · en cocina  → Caja imprimió y el papel ya está allá
 */
function OrderProgress({ draft }: { draft: Draft | undefined }) {
  if (!draft || draft.items.length === 0) {
    return (
      <Badge variant="secondary" className="gap-1 text-xs">
        Vacía
      </Badge>
    );
  }

  const porEnviar = draft.items.filter((i) => i.syncedAt === null).length;
  const enCaja = draft.items.filter((i) => i.syncedAt !== null && i.printedAt === null).length;
  const enCocina = draft.items.filter((i) => i.printedAt !== null).length;

  // Se muestra el estado MENOS avanzado que quede pendiente: es el que todavía puede
  // requerir algo del mesero.
  if (porEnviar > 0) {
    return (
      <Badge className="gap-1 text-xs">
        <Send className="size-3" />
        {porEnviar} por enviar
      </Badge>
    );
  }

  if (enCaja > 0) {
    return (
      <Badge className="bg-warning text-warning-foreground gap-1 text-xs">
        <Clock className="size-3" />
        En Caja
      </Badge>
    );
  }

  return (
    <Badge className="bg-success text-success-foreground gap-1 text-xs">
      <Printer className="size-3" />
      {enCocina} en cocina
    </Badge>
  );
}
