import type { ReactNode } from "react";
import Link from "next/link";

import { CONTENEDOR } from "@/components/layout/page";
import { Wordmark } from "@/components/layout/wordmark";
import { cn } from "@/lib/utils";

/**
 * La barra superior.
 *
 * ES UNA TARJETA, no una franja pegada al borde. Flota con el mismo margen lateral que
 * el resto del contenido y el mismo radio, así que la pantalla entera se lee como una
 * pila de tarjetas sobre un suelo gris — que es la regla que ordena todo el rediseño.
 *
 * NO lleva navegación: los destinos viven en la barra flotante de abajo. Aquí solo va
 * quién es la app y quién eres tú, que son las dos cosas que no cambian al moverse por
 * la aplicación.
 */
export function AppBar({
  children,
  hrefInicio = "/",
  className,
}: {
  /** Lo que va a la derecha: identidad, estado de sincronización, salir. */
  children?: ReactNode;
  /**
   * A dónde lleva la marca. El mesero la deja sin enlace: su navegación es de cliente y
   * un `<Link>` pediría al servidor una carga que puede no llegar sin señal.
   */
  hrefInicio?: string | null;
  className?: string;
}) {
  return (
    <div className={cn(CONTENEDOR, "pt-4 pb-1 sm:pt-5", className)}>
      <header className="tarjeta flex h-16 items-center gap-3 px-3 sm:h-18 sm:px-5">
        {hrefInicio ? (
          <Link
            href={hrefInicio}
            aria-label="Xeiva · inicio"
            className="shrink-0 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-[var(--marca-200)]"
          >
            <Wordmark />
          </Link>
        ) : (
          <span className="shrink-0">
            <Wordmark />
          </span>
        )}

        <div className="ml-auto flex min-w-0 items-center gap-2">{children}</div>
      </header>
    </div>
  );
}

/**
 * El bloque de identidad: quién eres y la salida, juntos en su propia tarjeta.
 *
 * VA APILADO. Detrás asoma otra tarjeta desplazada hacia la derecha (`.apilada`), y eso
 * hace dos cosas: da profundidad real —dos planos, no una sombra más grande simulándola—
 * y separa esta esquina del resto de la barra sin gastar color ni dibujar una línea.
 *
 * Las iniciales dentro de un círculo tintado en vez de una foto: no hay fotos del
 * personal en el sistema, y un avatar genérico de silueta gris no dice nada que el
 * nombre no diga mejor. En pantalla angosta queda solo el círculo — dos letras siguen
 * identificando a alguien; un nombre recortado a "Adm…", no.
 */
export function BloqueUsuario({
  nombre,
  rol,
  children,
}: {
  nombre: string;
  rol: string;
  /** El botón de salir, o lo que tenga que vivir pegado a la identidad. */
  children?: ReactNode;
}) {
  const iniciales = nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <span className="apilada">
      <span className="bg-muted flex items-center gap-2 rounded-[var(--r-md)] py-1.5 pr-1.5 pl-2 sm:gap-3 sm:pl-3">
      <span
        aria-hidden
        className="font-button flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--marca-600)] text-[0.8125rem] font-bold text-white shadow-[var(--sombra-1)]"
      >
        {iniciales}
      </span>

      <span className="hidden flex-col leading-tight sm:flex">
        <span className="text-[0.8125rem] font-bold">{nombre}</span>
        <span className="rotulo text-[0.625rem]">{rol}</span>
      </span>

        {children}
      </span>
    </span>
  );
}
