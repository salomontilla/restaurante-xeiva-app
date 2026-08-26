"use client";

import { Printer, RefreshCw, Volume2, WifiOff } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";

import { usePrintAlert } from "../use-print-alert";
import { useTableMap, type TableMapRow } from "../use-table-map";
import { tableCardClasses, type TableState } from "../table-state";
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
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Mesas</h1>
          <p className="text-muted-foreground text-sm">
            {ocupadas} ocupadas de {rows.length}
          </p>
        </div>

        <div className="flex items-center gap-2">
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

      {/* Leyenda: sin ella, "verde/rojo/ámbar" es folclore que cada quien interpreta. */}
      <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <LegendDot className="border-success/50 bg-success/20">Libre</LegendDot>
        <LegendDot className="border-primary bg-primary/20">Ocupada</LegendDot>
        <LegendDot className="border-warning bg-warning/30">Por imprimir</LegendDot>
      </div>

      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}

      {/* Lo que falta llevar a Cocina va arriba: es la única acción urgente de Caja. */}
      {pendientes.length > 0 ? (
        <section
          role="status"
          className="border-warning bg-warning/10 flex flex-col gap-2 rounded-lg border-2 p-3"
        >
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Printer className="size-5" />
            {pendientes.length === 1
              ? "1 mesa esperando ir a Cocina"
              : `${pendientes.length} mesas esperando ir a Cocina`}
          </h2>
          <p className="text-muted-foreground text-xs">
            Cocina no sabe de esta comida hasta que imprimas. Toca la mesa para ver e imprimir.
          </p>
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
            roomId={room.dining_room_id ?? ""}
            name={room.dining_room_name ?? "Sin salón"}
            meta={`${roomOcupadas} de ${roomTables.length} ocupadas`}
          >
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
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

function LegendDot({ className, children }: { className: string; children: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span aria-hidden className={cn("size-3 rounded border-2", className)} />
      {children}
    </span>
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
        "flex min-h-28 flex-col justify-between rounded-lg border-2 p-3 transition-colors",
        tableCardClasses(state),
      )}
    >
      <div className="flex flex-col gap-0.5">
        {/* El salón va ARRIBA del número: "Mesa 3" existe en más de un salón. */}
        <div className="flex items-start justify-between gap-2">
          <RoomTag roomId={row.dining_room_id ?? ""} name={row.dining_room_name ?? ""} />
          {state === "por-imprimir" ? (
            <Printer className="text-warning size-4 shrink-0" />
          ) : null}
        </div>
        <span className="text-lg font-semibold">{row.table_label}</span>
      </div>

      {state === "libre" ? (
        <span className="text-success text-xs font-medium">Libre</span>
      ) : (
        <div className="flex flex-col gap-0.5">
          <span className="cifra">{formatMoney(row.open_order_total)}</span>
          <span className="text-muted-foreground truncate text-xs">
            {row.assigned_waiter_name ?? "Sin mesero"}
          </span>
          {(row.checks_count ?? 0) > 1 ? (
            <Badge variant="secondary" className="w-fit text-xs">
              {row.checks_count} cuentas
            </Badge>
          ) : null}
        </div>
      )}
    </Link>
  );
}
