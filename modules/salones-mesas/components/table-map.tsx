"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { Aviso, PageHead, Pildora, Section } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Icono } from "@/components/ui/icon";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

import { usePrintAlert } from "../use-print-alert";
import { useTableMap, type TableMapRow } from "../use-table-map";
import { type TableState } from "../table-state";
import { desfaseDeReloj, formatearDuracion, useReloj } from "../tiempo-mesa";
import { TableTile } from "./table-tile";

/**
 * Mapa de mesas de Caja, en vivo.
 *
 * Lo que Caja necesita ver de un vistazo, en este orden:
 *   1. qué mesas tienen algo SIN IMPRIMIR  → hay comida esperando ir a Cocina
 *   2. qué mesas están ocupadas y por cuánto
 *   3. qué mesas están libres
 *
 * EL FILTRO POR SALÓN ES UN SEGMENTADO, no un desplegable. Con tres o cuatro salones,
 * un desplegable esconde tras un toque lo que cabe en una fila — y en hora pico Caja
 * cambia de salón cada pocos segundos.
 *
 * EL RESUMEN cuenta las tres cosas que le pueden pasar a una mesa. No es decoración: es
 * lo que permite saber si hay que actuar sin recorrer la cuadrícula entera con la vista.
 *
 * CADA MESA OCUPADA DICE CUÁNTO LLEVA. Es la pregunta que Caja se hace mirando el salón
 * —"¿esa mesa lleva mucho?"— y hasta ahora había que acordarse. Se mide contra la hora
 * del SERVIDOR (`server_now`), no contra el reloj de esta máquina: ver `tiempo-mesa.ts`.
 */
export function TableMap() {
  const { rows, status, error, refetch } = useTableMap();
  const [salon, setSalon] = useState<string | null>(null);

  const pendientes = (rows ?? []).filter((row) => row.has_unprinted_items);
  const hayOcupadas = (rows ?? []).some((row) => row.is_occupied);

  // Antes del early return: los hooks no pueden llamarse condicionalmente.
  const { testSound } = usePrintAlert(pendientes.length);
  // El reloj solo corre si hay algo que contar.
  const ahora = useReloj(hayOcupadas);
  // Se toma de la primera fila: `now()` es el mismo valor para toda la consulta.
  const desfase = desfaseDeReloj(rows?.[0]?.server_now);

  if (rows === null) {
    return (
      <>
        <PageHead title="Mesas" icono="mesas" />
        <Aviso icono="reloj">Cargando el mapa de mesas…</Aviso>
      </>
    );
  }

  const salones = [...new Map(rows.map((row) => [row.dining_room_id, row])).values()].sort(
    (a, b) =>
      (a.dining_room_sort_order ?? 0) - (b.dining_room_sort_order ?? 0) ||
      (a.dining_room_name ?? "").localeCompare(b.dining_room_name ?? ""),
  );

  const visibles = salon ? rows.filter((r) => r.dining_room_id === salon) : rows;

  const libres = visibles.filter((r) => !r.is_occupied).length;
  const ocupadas = visibles.filter((r) => r.is_occupied && !r.has_unprinted_items).length;
  const porImprimir = visibles.filter((r) => r.has_unprinted_items).length;

  return (
    <>
      <PageHead
        title="Mesas"
        icono="mesas"
        meta={`${visibles.length - libres} ocupadas de ${visibles.length}`}
        action={
          <>
            {/*
             * Sin tiempo real: el punto refuerza la palabra, nunca informa solo. Si el
             * WebSocket se cayó, Caja tiene que saberlo — un mapa congelado que parece
             * estar en vivo es peor que no tener mapa.
             */}
            {status === "sin-conexion" ? (
              <Pildora tono="ocupado" icono="sin_senal">
                Sin tiempo real
              </Pildora>
            ) : null}
            <Button variant="ghost" size="icon" onClick={testSound}>
              <Icono nombre="sonido" titulo="Probar el sonido de aviso" />
            </Button>
            <Button variant="tonal" onClick={() => void refetch()}>
              <Icono nombre="actualizar" />
              Actualizar
            </Button>
          </>
        }
      >
        {/*
         * El filtro y el resumen viven DENTRO del encabezado: son los controles que
         * mandan sobre toda la pantalla, así que pertenecen al bloque que la nombra.
         */}
        <div className="flex flex-col gap-3">
          {salones.length > 1 ? (
            <div className="hundido flex gap-1 overflow-x-auto p-1">
              <ChipSalon activo={salon === null} onClick={() => setSalon(null)}>
                Todos
              </ChipSalon>
              {salones.map((s) => (
                <ChipSalon
                  key={s.dining_room_id}
                  activo={salon === s.dining_room_id}
                  onClick={() => setSalon(s.dining_room_id)}
                >
                  {s.dining_room_name ?? "Sin salón"}
                </ChipSalon>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <Resumen tono="exito" n={libres} texto="libres" />
            <Resumen tono="ocupado" n={ocupadas} texto="ocupadas" />
            <Resumen tono="aviso" n={porImprimir} texto="por imprimir" />
          </div>
        </div>
      </PageHead>

      {error ? <Aviso tono="error">{error}</Aviso> : null}

      {/* ── Lo urgente ────────────────────────────────────────────────────────
          Es la única acción con reloj de toda la pantalla de Caja: mientras no se
          imprima, Cocina no sabe que esa comida existe. */}
      {pendientes.length > 0 ? (
        <section
          role="status"
          className="border-warning/45 bg-warning-surface flex flex-col gap-3 rounded-[var(--r-lg)] border p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden
              className="bg-warning text-warning-foreground flex size-10 shrink-0 items-center justify-center rounded-[var(--r-sm)]"
            >
              <Icono nombre="imprimir" tamano="1.35rem" />
            </span>
            <div className="min-w-0">
              <h2 className="text-warning text-base leading-tight">
                {pendientes.length === 1
                  ? "1 mesa esperando ir a Cocina"
                  : `${pendientes.length} mesas esperando ir a Cocina`}
              </h2>
              <p className="text-muted-foreground mt-0.5 text-xs">
                Cocina no sabe de esta comida hasta que imprimas.
              </p>
            </div>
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


      {/* ── El plano ──────────────────────────────────────────────────────── */}
      {salones
        .filter((s) => !salon || s.dining_room_id === salon)
        .map((room) => {
          const roomTables = rows
            .filter((row) => row.dining_room_id === room.dining_room_id)
            .sort(
              (a, b) =>
                (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
                (a.table_label ?? "").localeCompare(b.table_label ?? ""),
            );

          const roomOcupadas = roomTables.filter((row) => row.is_occupied).length;

          return (
            <Section
              key={room.dining_room_id}
              label={room.dining_room_name ?? "Sin salón"}
              meta={`${roomOcupadas} de ${roomTables.length} ocupadas`}
            >
              <ul className="rejilla-mesas">
                {roomTables.map((row) => {
                  const state = stateOf(row);
                  const libre = !row.is_occupied;

                  return (
                    <li key={row.table_id}>
                      <TableTile
                        href={`/caja/mesa/${row.table_id}`}
                        room={row.dining_room_name ?? ""}
                        label={row.table_label ?? ""}
                        puestos={row.seats}
                        state={state}
                        figure={libre ? null : formatMoney(row.open_order_total)}
                        tiempo={
                          libre
                            ? null
                            : formatearDuracion(row.open_order_opened_at, desfase, ahora)
                        }
                        detail={
                          libre
                            ? null
                            : `${row.assigned_waiter_name ?? "Sin mesero"}${
                                (row.checks_count ?? 0) > 1 ? ` · ${row.checks_count} cuentas` : ""
                              }`
                        }
                        insignia={
                          row.has_unprinted_items
                            ? { texto: "Imprimir", icono: "imprimir" }
                            : undefined
                        }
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

/** Un salón del segmentado. Píldora, y la activa se levanta en blanco sobre el hundido. */
function ChipSalon({
  activo,
  onClick,
  children,
}: {
  activo: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={cn(
        "font-button h-10 shrink-0 rounded-full px-4 text-[0.8125rem] font-semibold whitespace-nowrap transition-all duration-[140ms]",
        activo
          ? "bg-card text-foreground shadow-[var(--sombra-1)]"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Una cifra del resumen.
 *
 * El punto de color va DELANTE de la palabra, no en lugar de ella: es a la vez la
 * leyenda del mapa y el conteo, así que quien no distinga los tonos sigue leyendo
 * cuántas mesas hay de cada cosa.
 */
function Resumen({
  tono,
  n,
  texto,
}: {
  tono: "exito" | "ocupado" | "aviso";
  n: number;
  texto: string;
}) {
  const punto = {
    exito: "bg-success",
    ocupado: "bg-occupied",
    aviso: "bg-warning",
  }[tono];

  return (
    <span className="hundido flex items-center gap-2 px-3.5 py-2">
      <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", punto)} />
      <span className="cifra text-sm">{n}</span>
      <span className="text-muted-foreground text-xs">{texto}</span>
    </span>
  );
}

function stateOf(row: TableMapRow): TableState {
  if (row.has_unprinted_items) return "por-imprimir";
  return row.is_occupied ? "ocupada" : "libre";
}
