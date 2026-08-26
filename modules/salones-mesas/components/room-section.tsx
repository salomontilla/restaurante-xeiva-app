import type { ReactNode } from "react";

/**
 * Un salón con sus mesas.
 *
 * Sin caja, sin borde de color, sin fondo propio: encabezado, una línea de un píxel y
 * espacio. Antes era un contenedor con borde de 2px y un color por salón; eso separaba
 * bien pero convertía la pantalla en una colcha de retazos, y con seis salones eran seis
 * tonos compitiendo con el verde, el ámbar y el rojo que sí significan algo.
 *
 * Lo que evita marcar la mesa del salón equivocado no es el color del contenedor: es el
 * nombre del salón DENTRO de cada mesa, donde el dedo va a tocar. Eso se conserva.
 */
export function RoomSection({
  name,
  meta,
  children,
}: {
  name: string;
  /** Texto corto a la derecha del nombre, ej. "3 de 8 ocupadas". */
  meta?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="border-border flex items-baseline justify-between gap-3 border-b pb-2">
        <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">{name}</h2>
        {meta ? <span className="text-muted-foreground text-xs">{meta}</span> : null}
      </div>

      {children}
    </section>
  );
}

/**
 * El nombre del salón dentro de una mesa.
 *
 * Es la pieza que evita marcar la mesa equivocada: está donde se toma la decisión —en el
 * recuadro que el dedo va a tocar— y no en el encabezado, que al hacer scroll queda
 * fuera de pantalla. Va en gris a propósito: nombra el salón sin gastar color, que aquí
 * está reservado para el estado.
 */
export function RoomTag({ name }: { name: string }) {
  return (
    <span className="text-muted-foreground block truncate text-[0.65rem] font-medium tracking-[0.08em] uppercase">
      {name}
    </span>
  );
}
