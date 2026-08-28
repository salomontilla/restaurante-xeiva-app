import type { ReactNode } from "react";
import { Info } from "lucide-react";

import { cn } from "@/lib/utils";

import { adminSection } from "../sections";

/**
 * Encabezado común de las páginas del admin.
 *
 * Antes cada página armaba el suyo y ninguna se parecía a otra: títulos con distinto
 * tamaño, la acción principal a veces a la derecha y a veces abajo, y un párrafo de
 * reglas de negocio metido bajo el título — que es lo que hacía ver las pantallas
 * "desorganizadas y con harto texto".
 *
 * La estructura es siempre la misma: ícono de la sección, título, una línea, y la acción
 * principal a la derecha. Las reglas largas bajan a `AdminNote`, que es un pie de página
 * y no compite con el título.
 */
export function AdminPageHeader({
  href,
  title,
  description,
  action,
}: {
  /** El href de la sección: de ahí salen el ícono y el color. */
  href: string;
  /** Solo si hace falta pisar el nombre del registro. */
  title?: string;
  description?: string;
  /** La acción principal de la página, casi siempre "Crear…". */
  action?: ReactNode;
}) {
  const section = adminSection(href);
  if (!section) return null;

  const Icon = section.icon;

  return (
    /*
     * El color de la sección en una BANDA, no en un cuadrito.
     *
     * El acento vivía solo en un recuadro de 44px: técnicamente presente, visualmente
     * inexistente en una pantalla de 1440px. Como banda ocupa el ancho del encabezado y
     * por fin hace su trabajo —decir en qué sección estás— sin invadir el contenido,
     * que sigue sobre superficie neutra.
     */
    <div className={cn("rounded-xl border p-4 sm:p-5", section.tint, section.edge)}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden
            className={cn(
              "bg-card flex size-11 shrink-0 items-center justify-center rounded-xl",
            )}
          >
            <Icon className={cn("size-5", section.ink)} />
          </span>

          <div className="min-w-0">
            <h1 className="font-heading truncate text-xl font-semibold">
              {title ?? section.label}
            </h1>
            <p className="text-muted-foreground text-sm">
              {description ?? section.description}
            </p>
          </div>
        </div>

        {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
      </div>
    </div>
  );
}

/**
 * Una regla de negocio que conviene recordar, sin robarle protagonismo al contenido.
 *
 * "Nada se borra: dar de baja oculta el salón sin afectar los pedidos ya cobrados" es
 * información valiosa, pero no es el titular de la pantalla. Antes vivía bajo el `<h1>`,
 * en el sitio de más peso visual de la página, y era lo primero que se leía cada vez
 * aunque solo importe la primera.
 */
export function AdminNote({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground flex items-start gap-2 text-xs">
      <Info aria-hidden className="mt-px size-3.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
