import { Icono } from "@/components/ui/icon";
import { FormaMesa } from "@/modules/salones-mesas/components/forma-mesa";

import { Button } from "@/components/ui/button";
import { SUPERFICIE_INTERACTIVA } from "@/lib/interactive";
import { cn } from "@/lib/utils";
import { setRoomActive, setTableActive } from "@/modules/salones-mesas/actions";
import type { RoomWithTables } from "@/modules/salones-mesas/queries";

import {
  BulkTablesDialog,
  CreateTableDialog,
  EditRoomDialog,
  EditTableDialog,
} from "./dialogs";
import { ToggleActive } from "./toggle-active";

/** "1 mesa" y no "1 mesas". */
export function plural(n: number, uno: string, varios: string): string {
  return `${n} ${n === 1 ? uno : varios}`;
}

/**
 * Un salón y sus mesas en el admin.
 *
 * SIN TARJETA. Antes cada salón era una `Card` y dentro cada mesa un recuadro con
 * borde: dos niveles de caja para lo que es una lista. La sección se separa ahora con
 * encabezado, una línea de un píxel y espacio — el mismo vocabulario que usan los
 * salones en el panel de Caja, así que las dos pantallas se leen igual.
 *
 * UN SOLO CONTROL POR MESA. Antes cada mesa arrastraba "Editar" y "Baja" al lado: con
 * trece mesas eran veintiséis botones del mismo peso, y ninguno decía cuál era el
 * camino normal. Ahora el recuadro ENTERO abre la edición, y dar de baja vive dentro de
 * esa hoja, que es donde se decide con el contexto a la vista.
 */
export function RoomAdmin({ room }: { room: RoomWithTables }) {
  const activas = room.tables.filter((t) => t.is_active);
  const deBaja = room.tables.filter((t) => !t.is_active);
  const ocupadas = activas.filter((t) => t.assigned_waiter_id).length;

  return (
    /*
     * NIVEL 1 — el salón es un bloque: contiene sus mesas en vez de compartir el suelo
     * con ellas. Antes el encabezado y los recuadros de mesa estaban al mismo nivel
     * sobre la página, así que nada se leía como "estas mesas son de este salón".
     */
    <section className="tarjeta flex flex-col overflow-hidden">
      <div className="border-border flex flex-wrap items-baseline justify-between gap-x-4 gap-y-3 border-b p-5">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="font-heading text-lg font-semibold">{room.name}</h2>
          <p className="text-muted-foreground text-xs">
            {plural(activas.length, "mesa", "mesas")}
            {ocupadas > 0 ? ` · ${plural(ocupadas, "ocupada", "ocupadas")} ahora` : ""}
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-1 sm:w-auto">
          <CreateTableDialog roomId={room.id} />
          <BulkTablesDialog roomId={room.id} />
          <EditRoomDialog room={room} />
          <ToggleActive id={room.id} active action={setRoomActive} />
        </div>
      </div>

      <div className="flex flex-col gap-4 p-5">
      {activas.length === 0 ? (
        <EmptyRoom roomId={room.id} />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(7.5rem,100%),1fr))] gap-3">
          {activas.map((table) => (
            <li key={table.id}>
              <EditTableDialog
                table={table}
                roomId={room.id}
                occupied={Boolean(table.assigned_waiter_id)}
                trigger={
                  <TableChip
                    label={table.label}
                    seats={table.seats}
                    occupied={Boolean(table.assigned_waiter_id)}
                  />
                }
              />
            </li>
          ))}
        </ul>
      )}

      {deBaja.length > 0 ? <InactiveTables tables={deBaja} /> : null}
      </div>
    </section>
  );
}

/**
 * El recuadro de una mesa, que ES el botón de editar.
 *
 * Sale un `<button>` de verdad, así que `FormDialog` lo puede usar como `render` del
 * disparador sin perder semántica.
 */
function TableChip({
  label,
  seats,
  occupied,
}: {
  label: string;
  seats: number | null;
  occupied: boolean;
}) {
  return (
    <button
      type="button"
      /*
       * NIVEL 2 — hundido y sin borde, con la firma de lo interactivo: hover, anillo
       * de foco e indicador permanente.
       */
      className={cn(
        SUPERFICIE_INTERACTIVA,
        "group/mesa relative flex w-full flex-col items-center gap-1.5 rounded-[var(--r-sm)] border px-2 py-3",
        occupied
          ? "bg-occupied-surface border-occupied/30 hover:bg-occupied-surface"
          : "border-transparent",
      )}
    >

      {/*
       * El lápiz es la única señal que sobrevive en táctil: ahí no hay hover ni
       * cursor, así que sin él nada dice que el recuadro entero abre el editor.
       */}
      <Icono
        nombre="editar"
        aria-hidden
        className="text-muted-foreground absolute top-2 right-2 opacity-45"
        tamano="0.85rem"
      />

      {/* La mesa, con tantas sillas como puestos tenga. */}
      <span className="flex h-20 w-full items-center justify-center">
        <FormaMesa
          puestos={seats}
          className={cn(
            "max-h-20 w-auto max-w-full",
            occupied ? "text-occupied/55" : "text-muted-foreground",
          )}
        />
      </span>

      <span className="font-heading w-full truncate text-center text-[0.9375rem] font-bold">
        {label}
      </span>
      <span className={cn("rotulo text-[0.5625rem]", occupied && "text-occupied")}>
        {occupied ? "Ocupada ahora" : seats ? plural(seats, "puesto", "puestos") : "Sin puestos"}
      </span>

      {/* Los puestos no se pierden cuando la mesa está ocupada: bajan a una línea
          más, porque el dato sigue haciendo falta para decidir. */}
      {occupied && seats ? (
        <span className="text-muted-foreground text-[0.5625rem]">
          {plural(seats, "puesto", "puestos")}
        </span>
      ) : null}
    </button>
  );
}

/** Empty state que enseña: dice qué falta Y ofrece hacerlo, sin salir de aquí. */
function EmptyRoom({ roomId }: { roomId: string }) {
  return (
    <div className="bg-sunken flex flex-col items-start gap-3 rounded-lg p-4">
      <p className="text-muted-foreground text-sm">
        Este salón todavía no tiene mesas. Los meseros no lo van a ver hasta que agregues
        al menos una.
      </p>
      <div className="flex flex-wrap gap-2">
        <CreateTableDialog
          roomId={roomId}
          trigger={
            <Button size="sm">
              <Icono nombre="mas" />
              Agregar la primera
            </Button>
          }
        />
        <BulkTablesDialog
          roomId={roomId}
          trigger={
            <Button variant="outline" size="sm">
              Numeración corrida
            </Button>
          }
        />
      </div>
    </div>
  );
}

function InactiveTables({ tables }: { tables: RoomWithTables["tables"] }) {
  return (
    <details className="group">
      {/* `marker:content-none` y chevron propio: el triángulo del navegador no pertenece
          a ningún sistema de diseño. */}
      <summary className="text-muted-foreground hover:text-foreground flex w-fit cursor-pointer items-center gap-1.5 text-xs marker:content-none">
        <span
          aria-hidden
          className="inline-block transition-transform group-open:rotate-90"
        >
          ›
        </span>
        {plural(tables.length, "mesa dada de baja", "mesas dadas de baja")}
      </summary>

      <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(min(8rem,100%),1fr))] gap-2">
        {tables.map((table) => (
          <li
            key={table.id}
            className="bg-sunken flex items-center justify-between gap-1 rounded-lg py-1 pr-1 pl-3"
          >
            <span className="text-muted-foreground truncate text-sm">{table.label}</span>
            <ToggleActive id={table.id} active={false} action={setTableActive} />
          </li>
        ))}
      </ul>
    </details>
  );
}
