import type { ReactNode } from "react";

import { PageHead } from "@/components/layout/page";
import { Icono } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

import { adminSection } from "../sections";

/**
 * Encabezado de una página del admin.
 *
 * Es una capa fina sobre `PageHead`: aporta el título desde `ADMIN_SECTIONS` —para que
 * el mismo sitio no se llame de dos formas— y el recuadro tintado con el color de la
 * sección, que es lo que dice de un vistazo en qué parte del panel estás.
 *
 * `description` es para una CIFRA o un rango que cambia ("12 ago — 18 ago"), no para
 * repetir bajo el título la frase que ya está en la tarjeta de la portada: esa frase
 * sirve antes de entrar; una vez dentro, quien mira la lista de platos ya sabe qué es.
 */
export function AdminPageHeader({
  href,
  title,
  description,
  action,
  children,
}: {
  /** El `href` de la sección: de ahí salen el título, el icono y el color. */
  href: string;
  /** Solo si hace falta pisar el nombre de la sección. */
  title?: string;
  /** Corto: una cifra o un rango, no una frase explicativa. */
  description?: ReactNode;
  /** La acción principal de la página, casi siempre "Crear…". */
  action?: ReactNode;
  /** Contenido extra bajo el título: filtros, segmentados, resúmenes. */
  children?: ReactNode;
}) {
  const section = adminSection(href);
  if (!section) return null;

  return (
    <PageHead
      title={title ?? section.label}
      meta={description}
      action={action}
      icono={section.icono}
      // El recuadro lleva el tinte de ESTA sección, no el rojo de marca.
      iconoClassName={cn(section.tint, section.ink)}
    >
      {children}
    </PageHead>
  );
}

/**
 * Una regla de negocio que conviene recordar, sin robarle protagonismo al contenido.
 *
 * "Nada se borra: dar de baja oculta el salón sin afectar los pedidos ya cobrados" es
 * información valiosa, pero no es el titular de la pantalla. Antes vivía bajo el h1, en
 * el sitio de más peso visual de la página, y era lo primero que se leía cada vez aunque
 * solo importe la primera.
 */
export function AdminNote({ children }: { children: ReactNode }) {
  return (
    <aside className="hundido flex items-start gap-3 p-4">
      <span aria-hidden className="text-muted-foreground mt-px shrink-0">
        <Icono nombre="aviso" tamano="1.1rem" />
      </span>
      <p className="text-muted-foreground max-w-prose text-xs leading-relaxed">{children}</p>
    </aside>
  );
}
