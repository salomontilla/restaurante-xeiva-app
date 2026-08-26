"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { roomAccent } from "../table-state";

/**
 * Un salón con sus mesas, como un bloque cerrado.
 *
 * Antes era un título gris con una grilla debajo, y al hacer scroll los salones se
 * fundían en una sola lista: "Mesa 3" de Mango y "Mesa 3" de Frente quedaban a un dedo
 * de distancia y la gente marcaba la que no era. Ahora cada salón es un contenedor con
 * borde, fondo y barra de color propios.
 *
 * EL ENCABEZADO NO ES `sticky`, y esto es a propósito.
 *
 * Lo fue, y se veía mal: `overflow-hidden` en la sección convierte a esa sección en el
 * contenedor de recorte del `sticky`, así que el encabezado dejaba de pegarse a la
 * ventana y se deslizaba POR ENCIMA de las mesas del propio salón. El nombre del salón
 * terminaba tapando los recuadros.
 *
 * Se podría arreglar quitando el `overflow-hidden` y subiendo el z-index, pero no vale
 * la pena: lo que el `sticky` intentaba resolver —saber en qué salón estás mientras
 * recorres— ya lo resuelve mejor `RoomTag`, que va DENTRO de cada mesa. Eso está donde
 * se toma la decisión, no en una barra flotante tres dedos más arriba.
 */
export function RoomSection({
  roomId,
  name,
  meta,
  children,
}: {
  roomId: string;
  name: string;
  /** Texto corto a la derecha del nombre, ej. "3 de 8 ocupadas". */
  meta?: ReactNode;
  children: ReactNode;
}) {
  const accent = roomAccent(roomId);

  return (
    <section className={cn("overflow-hidden rounded-xl border-2", accent.border, accent.surface)}>
      <div
        className={cn(
          "flex items-center justify-between gap-3 px-3 py-2",
          accent.header,
        )}
      >
        <h2 className="text-sm font-bold tracking-[0.12em] uppercase">{name}</h2>
        {meta ? <span className="text-xs font-medium opacity-90">{meta}</span> : null}
      </div>

      <div className="p-3">{children}</div>
    </section>
  );
}

/**
 * El nombre del salón dentro de una mesa.
 *
 * Es la pieza que de verdad evita marcar la mesa equivocada: está donde se toma la
 * decisión —en el recuadro que el dedo va a tocar— y no en el encabezado, que al hacer
 * scroll queda fuera de pantalla.
 */
export function RoomTag({ roomId, name }: { roomId: string; name: string }) {
  const accent = roomAccent(roomId);

  return (
    <span
      className={cn(
        "block truncate text-[0.6rem] font-bold tracking-[0.1em] uppercase",
        accent.tag,
      )}
    >
      {name}
    </span>
  );
}
