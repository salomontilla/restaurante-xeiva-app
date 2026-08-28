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
import {
  tableCardClasses,
  tableStateTextClass,
  TABLE_STATE_LABEL,
  type MeseroTableState,
} from "@/modules/salones-mesas/table-state";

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
      {/*
       * Sin leyenda de colores: cada mesa ya dice su estado con todas las letras, así
       * que una tabla de equivalencias arriba solo ocupa espacio y repite.
       */}
      <p className="text-muted-foreground text-xs">
        {misMesas === 0
          ? "No tienes mesas abiertas"
          : misMesas === 1
            ? "Tienes 1 mesa abierta"
            : `Tienes ${misMesas} mesas abiertas`}
      </p>

      {rooms.map((room) => {
        const roomTables = tables
          .filter((t) => t.roomId === room.roomId)
          .sort((a, b) => a.sortOrder - b.sortOrder || a.tableLabel.localeCompare(b.tableLabel));

        return (
          <RoomSection key={room.roomId} name={room.roomName}>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
                        "flex min-h-24 w-full flex-col items-start justify-between gap-2 rounded-lg border p-3 text-left transition-colors disabled:opacity-60",
                        // Anillo de foco: sin él, con teclado no se ve en qué mesa estás.
                        "focus-visible:ring-ring focus-visible:ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                        tableCardClasses(state, state !== "ajena"),
                      )}
                    >
                      <span className="w-full">
                        {/* El salón va ARRIBA del número: se lee antes de tocar. */}
                        <span className="flex items-start justify-between gap-1">
                          <RoomTag name={table.roomName} />
                          {state === "ajena" ? (
                            <Lock className="text-muted-foreground size-3.5 shrink-0" />
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-lg font-semibold">
                          {table.tableLabel}
                        </span>
                      </span>

                      <span className="flex w-full flex-col items-start gap-1">
                        {/*
                         * El estado SIEMPRE con letras. Los tres colores están casi a la
                         * misma luminosidad: sin texto, para quien no distingue verde de
                         * rojo son el mismo gris.
                         */}
                        <span
                          className={cn(
                            "text-xs font-semibold",
                            tableStateTextClass(state),
                          )}
                        >
                          {claiming === table.tableId
                            ? "Tomando…"
                            : state === "ajena"
                              ? (table.assignedWaiterName ?? TABLE_STATE_LABEL[state])
                              : TABLE_STATE_LABEL[state]}
                        </span>

                        {state === "mia" ? (
                          <>
                            <OrderProgress draft={draft} />
                            {table.openOrderTotal ? (
                              <span className="cifra text-sm">
                                {formatMoney(table.openOrderTotal)}
                              </span>
                            ) : null}
                          </>
                        ) : null}
                      </span>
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

/**
 * En qué punto va el pedido de esta mesa.
 *
 * Son tres hechos distintos y el mesero los confunde si no se nombran aparte:
 *   · por enviar → lo escribió pero todavía no salió del celular
 *   · en Caja    → llegó, pero Caja aún no lo imprimió (Cocina NO lo sabe)
 *   · en cocina  → Caja imprimió y el papel ya está allá
 *
 * Los chips van en blanco con borde de un píxel. El único que lleva color es "por
 * enviar", porque es el que le pide algo al mesero; los otros dos informan y no deben
 * gritar. El recuadro de la mesa ya dice su estado con color arriba.
 */
function OrderProgress({ draft }: { draft: Draft | undefined }) {
  if (!draft || draft.items.length === 0) {
    return (
      <Badge className="bg-background text-muted-foreground gap-1 border text-xs font-medium">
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
      <Badge className="bg-background text-occupied border-occupied/40 gap-1 border text-xs font-semibold">
        <Send className="size-3" />
        {porEnviar} por enviar
      </Badge>
    );
  }

  if (enCaja > 0) {
    return (
      <Badge className="bg-background text-muted-foreground gap-1 border text-xs font-medium">
        <Clock className="size-3" />
        En Caja
      </Badge>
    );
  }

  return (
    <Badge className="bg-background text-muted-foreground gap-1 border text-xs font-medium">
      <Printer className="size-3" />
      {enCocina} en cocina
    </Badge>
  );
}
