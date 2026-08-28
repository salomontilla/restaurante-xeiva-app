"use client";

import { Printer, RefreshCw, Volume2, WifiOff } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";

import { usePrintAlert } from "../use-print-alert";
import { useTableMap, type TableMapRow } from "../use-table-map";
import { tableCardClasses, tableStateTextClass, TABLE_STATE_LABEL, type TableState } from "../table-state";
import { RoomSection, RoomTag } from "./room-section";

/**
 * Mapa de mesas de Caja, en vivo.
 *
 * Lo que Caja necesita ver de un vistazo, en este orden:
 *   1. qué mesas tienen algo SIN IMPRIMIR  → hay comida esperando ir a Cocina
 *   2. qué mesas están ocupadas y por cuánto
 *   3. qué mesas están libres
 */
export function TableMap() {
  const { rows, status, error, refetch } = useTableMap();

  const pendientes = (rows ?? []).filter((row) => row.has_unprinted_items);

  // Antes del early return: los hooks no pueden llamarse condicionalmente.
  const { testSound } = usePrintAlert(pendientes.length);

  if (rows === null) {
    return <p className="text-muted-foreground p-4 text-sm">Cargando mesas…</p>;
  }

  const rooms = [...new Map(rows.map((row) => [row.dining_room_id, row])).values()].sort(
    (a, b) =>
      (a.dining_room_sort_order ?? 0) - (b.dining_room_sort_order ?? 0) ||
      (a.dining_room_name ?? "").localeCompare(b.dining_room_name ?? ""),
  );

  const ocupadas = rows.filter((row) => row.is_occupied).length;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Mesas</h1>
          <p className="text-muted-foreground text-sm">
            {ocupadas} ocupadas de {rows.length}
          </p>
        </div>

        <div className="flex items-center gap-1">
          {status === "sin-conexion" ? (
            <Badge variant="destructive" className="gap-1">
              <WifiOff className="size-3" />
              Sin tiempo real
            </Badge>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            onClick={testSound}
            aria-label="Probar el sonido de aviso"
            title="Probar el sonido de aviso"
          >
            <Volume2 className="size-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => void refetch()} aria-label="Actualizar">
            <RefreshCw className="size-4" />
          </Button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}

      {/*
       * Lo que falta llevar a Cocina va arriba: es la única acción urgente de Caja.
       * Es el único bloque de la pantalla con borde a tono pleno — con todo lo demás en
       * un píxel tenue, eso ya alcanza para que salte a la vista.
       */}
      {pendientes.length > 0 ? (
        <section
          role="status"
          className="border-warning bg-warning-surface flex flex-col gap-3 rounded-lg border p-4"
        >
          <div>
            <h2 className="text-warning flex items-center gap-2 text-base font-semibold">
              <Printer className="size-5" />
              {pendientes.length === 1
                ? "1 mesa esperando ir a Cocina"
                : `${pendientes.length} mesas esperando ir a Cocina`}
            </h2>
            <p className="text-muted-foreground mt-0.5 text-xs">
              Cocina no sabe de esta comida hasta que imprimas.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {pendientes.map((row) => (
              <Button
                key={row.table_id}
                size="sm"
                render={<Link href={`/caja/mesa/${row.table_id}`} />}
              >
                {row.dining_room_name} · Mesa {row.table_label}
              </Button>
            ))}
          </div>
        </section>
      ) : null}

      {rooms.map((room) => {
        const roomTables = rows
          .filter((row) => row.dining_room_id === room.dining_room_id)
          .sort(
            (a, b) =>
              (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
              (a.table_label ?? "").localeCompare(b.table_label ?? ""),
          );

        const roomOcupadas = roomTables.filter((row) => row.is_occupied).length;

        return (
          <RoomSection
            key={room.dining_room_id}
            name={room.dining_room_name ?? "Sin salón"}
            meta={`${roomOcupadas} de ${roomTables.length} ocupadas`}
          >
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {roomTables.map((row) => (
                <li key={row.table_id}>
                  <TableCard row={row} />
                </li>
              ))}
            </ul>
          </RoomSection>
        );
      })}
    </div>
  );
}

function stateOf(row: TableMapRow): TableState {
  if (row.has_unprinted_items) return "por-imprimir";
  return row.is_occupied ? "ocupada" : "libre";
}

function TableCard({ row }: { row: TableMapRow }) {
  const state = stateOf(row);

  return (
    <Link
      href={`/caja/mesa/${row.table_id}`}
      className={cn(
        "flex min-h-28 flex-col justify-between gap-2 rounded-lg border p-3 transition-colors",
        // Anillo de foco: sin él, con teclado no se ve en qué mesa estás.
        "focus-visible:ring-ring focus-visible:ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        tableCardClasses(state),
      )}
    >
      <div>
        {/* El salón va ARRIBA del número: "Mesa 3" existe en más de un salón. */}
        <RoomTag name={row.dining_room_name ?? ""} />
        <span className="mt-0.5 block text-xl font-semibold">{row.table_label}</span>
      </div>

      <div className="flex flex-col gap-0.5">
        {/*
         * La etiqueta del estado es obligatoria, no decorativa: los tres colores están
         * casi a la misma luminosidad y sin texto son el mismo gris para quien no
         * distingue verde de rojo.
         */}
        <span
          className={cn(
            "flex items-center gap-1 text-xs font-semibold",
            tableStateTextClass(state),
          )}
        >
          {state === "por-imprimir" ? <Printer className="size-3" /> : null}
          {TABLE_STATE_LABEL[state]}
        </span>

        {state !== "libre" ? (
          <>
            <span className="cifra text-sm">{formatMoney(row.open_order_total)}</span>
            <span className="text-muted-foreground truncate text-xs">
              {row.assigned_waiter_name ?? "Sin mesero"}
              {(row.checks_count ?? 0) > 1 ? ` · ${row.checks_count} cuentas` : ""}
            </span>
          </>
        ) : null}
      </div>
    </Link>
  );
}
