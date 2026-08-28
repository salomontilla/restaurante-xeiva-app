"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { toast } from "sonner";

import { Aviso, PageHead, Section } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Icono } from "@/components/ui/icon";
import { formatMoney } from "@/lib/money";
import { db, type CachedTable, type Draft } from "@/modules/offline/db";
import { useOffline } from "@/modules/offline/offline-provider";
import { claimTable } from "@/modules/salones-mesas/claim";
import { TableTile } from "@/modules/salones-mesas/components/table-tile";
import { TABLE_STATE_LABEL, type MeseroTableState } from "@/modules/salones-mesas/table-state";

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
 *   · mía     → puede pedir       (rojo)
 *   · libre   → puede tomarla     (verde, necesita señal)
 *   · ajena   → la ve, no la toca (gris, con el nombre de quien la atiende)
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
    return (
      <>
        <PageHead title="Mis mesas" icono="mesas" />
        <Aviso icono="reloj">Cargando las mesas guardadas en este celular…</Aviso>
      </>
    );
  }

  if (tables.length === 0) {
    return (
      <>
        <PageHead title="Mis mesas" icono="mesas" />
        <Aviso
          icono="sin_senal"
          action={
            <Button variant="tonal" onClick={() => void refresh()}>
              <Icono nombre="actualizar" />
              Reintentar
            </Button>
          }
        >
          No hay mesas guardadas en este celular todavía. Conéctate una vez al WiFi para
          descargarlas.
        </Aviso>
      </>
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
  const porEnviar = (drafts ?? []).reduce(
    (n, d) => n + (d.closed ? 0 : d.items.filter((i) => i.syncedAt === null).length),
    0,
  );

  return (
    <>
      {/*
       * Sin leyenda de colores: cada mesa dice su estado con todas las letras debajo del
       * mueble, así que una tabla de equivalencias arriba solo ocupa espacio y repite.
       */}
      <PageHead
        title="Mis mesas"
        icono="mesas"
        meta={
          misMesas === 0
            ? "No tienes ninguna abierta"
            : misMesas === 1
              ? "1 mesa abierta"
              : `${misMesas} mesas abiertas`
        }
      >
        {porEnviar > 0 ? (
          <p
            role="status"
            className="flex items-center gap-3 rounded-[var(--r-md)] bg-[var(--marca-50)] px-4 py-3"
          >
            <span
              aria-hidden
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--marca-600)] text-white"
            >
              <Icono nombre="enviar" tamano="1.1rem" />
            </span>
            <span className="text-sm leading-snug">
              <strong className="text-[var(--marca-700)]">
                {porEnviar} {porEnviar === 1 ? "plato" : "platos"} sin enviar
              </strong>{" "}
              <span className="text-muted-foreground">
                · abre la mesa y toca Enviar para que lleguen a Caja.
              </span>
            </span>
          </p>
        ) : null}
      </PageHead>

      {rooms.map((room) => {
        const roomTables = tables
          .filter((t) => t.roomId === room.roomId)
          .sort((a, b) => a.sortOrder - b.sortOrder || a.tableLabel.localeCompare(b.tableLabel));

        return (
          <Section
            key={room.roomId}
            label={room.roomName}
            meta={`${roomTables.filter((t) => t.assignedWaiterId === waiterId).length} tuyas`}
          >
            <ul className="rejilla-mesas">
              {roomTables.map((table) => {
                const state = stateOf(table, waiterId);
                const draft = drafts?.find((d) => d.tableId === table.tableId && !d.closed);
                const mia = state === "mia";
                const pendientes = mia
                  ? (draft?.items.filter((i) => i.syncedAt === null).length ?? 0)
                  : 0;

                return (
                  <li key={table.tableId}>
                    <TableTile
                      room={table.roomName}
                      label={table.tableLabel}
                      puestos={table.seats}
                      state={state}
                      stateText={
                        claiming === table.tableId
                          ? "Tomando…"
                          : state === "ajena"
                            ? (table.assignedWaiterName ?? TABLE_STATE_LABEL[state])
                            : undefined
                      }
                      figure={mia && table.openOrderTotal ? formatMoney(table.openOrderTotal) : null}
                      /* Si ya lo dice la píldora de arriba, aquí no se repite. */
                      detail={mia && pendientes === 0 ? progresoDelPedido(draft) : null}
                      /*
                       * Lo que exige algo del mesero sube a la píldora sobre el mueble.
                       * "En cocina" y "En Caja" son informativos y se quedan abajo, en
                       * gris: si todo llevara píldora, ninguna diría "mira esto".
                       */
                      insignia={
                        pendientes > 0
                          ? { texto: `${pendientes} sin enviar`, icono: "enviar" }
                          : undefined
                      }
                      onClick={() => void onTableClick(table)}
                      disabled={claiming === table.tableId}
                    />
                  </li>
                );
              })}
            </ul>
          </Section>
        );
      })}

    </>
  );
}

/**
 * En qué punto va el pedido de esta mesa, en una línea.
 *
 * Son tres hechos distintos y el mesero los confunde si no se nombran aparte:
 *   · por enviar → lo escribió pero todavía no salió del celular
 *   · en Caja    → llegó, pero Caja aún no lo imprimió (Cocina NO lo sabe)
 *   · en cocina  → Caja imprimió y el papel ya está allá
 *
 * Se muestra el estado MENOS avanzado que quede pendiente: es el que todavía puede
 * requerir algo del mesero.
 */
function progresoDelPedido(draft: Draft | undefined): string {
  if (!draft || draft.items.length === 0) return "Vacía";

  const porEnviar = draft.items.filter((i) => i.syncedAt === null).length;
  if (porEnviar > 0) return `${porEnviar} por enviar`;

  const enCaja = draft.items.filter((i) => i.syncedAt !== null && i.printedAt === null).length;
  if (enCaja > 0) return "En Caja";

  const enCocina = draft.items.filter((i) => i.printedAt !== null).length;
  return `${enCocina} en cocina`;
}
