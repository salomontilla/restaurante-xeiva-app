"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Icono, type NombreIcono } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/**
 * La barra de navegación: flotante, redondeada y ABAJO en toda pantalla.
 *
 * POR QUÉ ABAJO TAMBIÉN EN ESCRITORIO. No es un descuido de responsive, es la decisión
 * central de la estructura. El mesero trabaja de pie con el teléfono en una mano y el
 * pulgar solo alcanza el tercio inferior; Caja trabaja de pie frente a una pantalla y
 * baja la mano, no la sube. Que el control esté en el MISMO sitio en los dos
 * dispositivos es lo que permite que una persona pase del celular a la estación sin
 * volver a aprender dónde está nada.
 *
 * POR QUÉ FLOTA Y NO VA PEGADA AL BORDE. Despegada del canto y con el fondo
 * desenfocado, el contenido se ve pasar por debajo: eso comunica que la lista sigue y
 * que la barra está encima, no que la pantalla se acaba ahí.
 *
 * ACEPTA DOS FORMAS DE NAVEGAR:
 *   · `href`    → enlace normal (Caja y admin, que navegan por ruta)
 *   · `onClick` → cambio de vista en cliente (el mesero, cuya navegación no toca la red
 *                 para sobrevivir a quedarse sin señal a mitad de un pedido)
 */
export type ItemBarra = {
  clave: string;
  label: string;
  icono: NombreIcono;
  href?: string;
  onClick?: () => void;
  /** Cifra viva sobre el icono: "3" envíos pendientes, "2" mesas por imprimir. */
  insignia?: number;
};

export function BarraFlotante({
  items,
  activo,
  extra,
}: {
  items: ItemBarra[];
  /**
   * Qué ítem está activo. Si se omite, se deduce de la ruta — que es lo que quieren
   * Caja y el admin; el mesero lo pasa a mano porque su navegación es de cliente.
   */
  activo?: string;
  /** Lo que va al final, separado: salir, estado de sincronización. */
  extra?: ReactNode;
}) {
  const pathname = usePathname();

  const activoReal =
    activo ??
    // El más específico gana: `/caja/arqueo` no debe marcar también `/caja`.
    items
      .filter((i) => i.href && pathname.startsWith(i.href))
      .sort((a, b) => (b.href?.length ?? 0) - (a.href?.length ?? 0))[0]?.clave;

  return (
    <nav className="barra-flotante" aria-label="Navegación principal">
      {items.map((item) => {
        const esActivo = item.clave === activoReal;

        const contenido = (
          <>
            <span className="relative flex items-center">
              <Icono nombre={item.icono} tamano="1.4rem" />
              {item.insignia && item.insignia > 0 ? (
                <span
                  aria-hidden
                  className="bg-[var(--marca-600)] absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[0.625rem] font-bold text-white"
                >
                  {item.insignia > 9 ? "9+" : item.insignia}
                </span>
              ) : null}
            </span>
            {/*
             * La palabra del ítem inactivo se esconde en pantallas muy angostas (ver
             * `.barra-item` en design-system.css), pero la del activo NUNCA: siempre
             * queda una palabra en pantalla diciendo dónde estás. Un icono solo no lo
             * dice, y menos a alguien que usa la app dos días por semana.
             */}
            <span className="barra-texto">{item.label}</span>
            {item.insignia && item.insignia > 0 ? (
              <span className="sr-only">
                {item.insignia} {item.insignia === 1 ? "pendiente" : "pendientes"}
              </span>
            ) : null}
          </>
        );

        const clases = cn("barra-item", esActivo && "font-bold");

        if (item.href) {
          return (
            <Link
              key={item.clave}
              href={item.href}
              aria-current={esActivo ? "page" : undefined}
              className={clases}
            >
              {contenido}
            </Link>
          );
        }

        return (
          <button
            key={item.clave}
            type="button"
            onClick={item.onClick}
            aria-current={esActivo ? "page" : undefined}
            className={clases}
          >
            {contenido}
          </button>
        );
      })}

      {extra ? (
        <>
          <span aria-hidden className="bg-border mx-1 h-6 w-px shrink-0" />
          {extra}
        </>
      ) : null}
    </nav>
  );
}
