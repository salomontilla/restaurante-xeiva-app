import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";

import { Icono, type NombreIcono } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/**
 * Primitivas de página.
 *
 * LA REGLA: nada va suelto sobre el fondo. Cada apartado vive dentro de un PANEL —una
 * tarjeta blanca redondeada— y lo que separa un apartado de otro es el espacio entre
 * paneles, no una línea ni un título flotando en el aire.
 *
 * El ancho, el margen lateral y el ritmo vertical existen en UN solo sitio. Cuando cada
 * pantalla traía los suyos, al pasar de una a otra el contenido saltaba unos píxeles a
 * los lados — y eso es exactamente lo que se lee como "está desordenado" aunque cada
 * pantalla por separado se vea bien.
 */

/**
 * El contenedor.
 *
 * El margen lateral crece con la pantalla y SIEMPRE está: 16px en celular, 24px en
 * tablet, 40px de escritorio en adelante. Un panel pegado al canto del teléfono pierde
 * la sombra que lo levanta y se lee como un bloque cortado.
 */
export const CONTENEDOR = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10";

/**
 * El cuerpo de una pantalla.
 *
 * `con-barra` reserva abajo el hueco de la barra flotante. Va aquí y no en cada pantalla
 * porque olvidarlo en una sola deja el último elemento tapado, y eso no se nota hasta
 * que la lista crece.
 */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main
      className={cn(CONTENEDOR, "con-barra flex flex-1 flex-col gap-4 pt-1 sm:gap-5", className)}
    >
      {children}
    </main>
  );
}

/**
 * El encabezado de una pantalla — dentro de su propio panel.
 *
 * Aquí es donde vive la personalidad: el título grande en Montserrat con el interletrado
 * cerrado, el icono de la sección en su recuadro tintado y la acción principal a la
 * derecha. Antes era un `<h1>` de 20px flotando sobre el fondo, y una pantalla cuyo
 * título no se ve es una pantalla sin nombre.
 */
export function PageHead({
  title,
  meta,
  action,
  back,
  icono,
  iconoClassName,
  children,
}: {
  title: string;
  /** La cifra que resume la pantalla. Corta, no un párrafo. */
  meta?: ReactNode;
  /** La acción principal de la pantalla. */
  action?: ReactNode;
  /** La vuelta atrás, cuando esta pantalla se abrió desde otra. Usa `<Volver>`. */
  back?: ReactNode;
  /** Icono de la sección, en su recuadro tintado. */
  icono?: NombreIcono;
  /** Tinte del recuadro. El admin lo usa para el color de cada sección. */
  iconoClassName?: string;
  /** Contenido extra bajo el título: filtros, segmentados, resúmenes. */
  children?: ReactNode;
}) {
  return (
    <header className="panel flex flex-col gap-4">
      {back}

      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-4">
        <div className="flex min-w-0 items-center gap-3.5">
          {icono ? (
            <span
              aria-hidden
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-[var(--r-md)]",
                iconoClassName ?? "tinte-marca text-[var(--marca-600)]",
              )}
            >
              <Icono nombre={icono} tamano="1.55rem" />
            </span>
          ) : null}

          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="truncate text-[1.5rem] leading-none sm:text-[1.875rem]">{title}</h1>
            {meta ? (
              <span className="text-muted-foreground text-sm leading-snug">{meta}</span>
            ) : null}
          </div>
        </div>

        {action ? (
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:shrink-0">
            {action}
          </div>
        ) : null}
      </div>

      {children}
    </header>
  );
}

/**
 * Un apartado: rótulo arriba y contenido dentro de una tarjeta blanca.
 *
 * `plano` desactiva la tarjeta, y existe para un caso concreto: cuando el contenido YA
 * son tarjetas (la rejilla de secciones del admin, por ejemplo). Una tarjeta llena de
 * tarjetas es la caja dentro de la caja que hace ver una pantalla como una lista plana
 * de recuadros iguales.
 */
export function Section({
  label,
  meta,
  action,
  children,
  plano,
  className,
  contenidoClassName,
  style,
}: {
  label?: string;
  meta?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  /** Sin tarjeta: para cuando el contenido ya son tarjetas. */
  plano?: boolean;
  className?: string;
  contenidoClassName?: string;
  /** Para el desfase de la animación de entrada. */
  style?: CSSProperties;
}) {
  return (
    <section
      style={style}
      className={cn(plano ? "flex flex-col gap-3" : "panel flex flex-col gap-4", className)}
    >
      {label || meta || action ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          {label ? <h2 className="rotulo">{label}</h2> : <span />}
          <div className="flex flex-wrap items-center gap-2">
            {meta ? (
              <span className="text-muted-foreground text-xs font-semibold">{meta}</span>
            ) : null}
            {action}
          </div>
        </div>
      ) : null}

      <div className={cn("flex flex-col gap-3", contenidoClassName)}>{children}</div>
    </section>
  );
}

/**
 * La vuelta a la pantalla anterior.
 *
 * Píldora tenue con la flecha a la izquierda. Va ENCIMA del título y no dentro de la
 * barra: el título es información y esto es una acción, y mezclarlos en un mismo control
 * impide distinguir uno del otro.
 */
export function Volver({
  children = "Volver",
  onClick,
  href,
}: {
  children?: ReactNode;
  onClick?: () => void;
  href?: string;
}) {
  const clases =
    "text-muted-foreground hover:bg-muted hover:text-foreground font-button -ml-1 flex h-9 w-fit items-center gap-1.5 rounded-full pr-4 pl-3 text-[0.8125rem] font-semibold transition-colors";

  const contenido = (
    <>
      <Icono nombre="atras" tamano="0.85em" />
      {children}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={clases}>
        {contenido}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={clases}>
      {contenido}
    </button>
  );
}

/**
 * Un estado vacío, de carga o de error.
 *
 * Con su icono en un círculo tenue: una pantalla vacía sin nada dibujado se lee como una
 * pantalla rota. El icono dice "aquí no hay nada TODAVÍA", que es distinto.
 */
export function Aviso({
  children,
  action,
  icono = "aviso",
  tono = "neutro",
}: {
  children: ReactNode;
  action?: ReactNode;
  icono?: NombreIcono;
  tono?: "neutro" | "error";
}) {
  return (
    <div className="flex flex-col items-center gap-4 px-4 py-12 text-center">
      <span
        aria-hidden
        className={cn(
          "flex size-14 items-center justify-center rounded-full",
          tono === "error" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground",
        )}
      >
        <Icono nombre={icono} tamano="1.75rem" />
      </span>

      <p
        role={tono === "error" ? "alert" : undefined}
        className={cn(
          "max-w-sm text-sm leading-relaxed",
          tono === "error" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {children}
      </p>

      {action}
    </div>
  );
}

/**
 * La acción principal, anclada al borde inferior.
 *
 * Es la pieza que hace que esto se sienta una app y no una página web. El mesero sostiene
 * el celular con una mano y el pulgar llega al tercio de abajo, no al encabezado. Un
 * botón al final de una lista de veinte platos obliga a hacer scroll para pulsarlo, y eso
 * con la bandeja en la otra mano no pasa.
 *
 * OCUPA EL SITIO DE LA BARRA FLOTANTE, no se apila encima: dos barras superpuestas en un
 * celular dejan la lista viéndose por una rendija.
 */
export function ActionBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "bg-card fixed inset-x-0 bottom-0 z-40",
        "border-border border-t shadow-[var(--sombra-barra)]",
        className,
      )}
    >
      <div
        className={cn(CONTENEDOR, "flex flex-col gap-3 pt-3")}
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * La píldora que lleva una cifra viva: "3 por enviar", "8 de 20 ocupadas".
 *
 * Existe para que un dato que cambia no se confunda con una etiqueta fija. Los tonos son
 * los mismos tres del estado de una mesa más el neutro, así que nunca inventa un color
 * nuevo.
 */
export function Pildora({
  children,
  tono = "neutro",
  icono,
  className,
}: {
  children: ReactNode;
  tono?: "neutro" | "marca" | "exito" | "aviso" | "ocupado";
  icono?: NombreIcono;
  className?: string;
}) {
  const tonos = {
    neutro: "bg-muted text-muted-foreground",
    marca: "bg-[var(--marca-100)] text-[var(--marca-700)]",
    exito: "bg-success-surface text-success",
    aviso: "bg-warning-surface text-warning",
    ocupado: "bg-occupied-surface text-occupied",
  } as const;

  return (
    <span
      className={cn(
        "font-button inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-bold whitespace-nowrap",
        tonos[tono],
        className,
      )}
    >
      {icono ? <Icono nombre={icono} tamano="0.95em" /> : null}
      {children}
    </span>
  );
}
