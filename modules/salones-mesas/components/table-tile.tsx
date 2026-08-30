import type { ReactNode } from "react";
import Link from "next/link";

import { Icono, type NombreIcono } from "@/components/ui/icon";
import { FormaMesa } from "@/modules/salones-mesas/components/forma-mesa";
import { cn } from "@/lib/utils";

import { TABLE_STATE_LABEL, type MeseroTableState } from "../table-state";

/**
 * Una mesa en el mapa. La misma pieza para Caja y para el mesero.
 *
 * LA MESA SE DIBUJA COMO UN MUEBLE, no como un rectángulo con un número dentro. Cuatro
 * sillas alrededor de un tablero: eso convierte una cuadrícula de fichas en un PLANO
 * del salón, y un plano se lee de un vistazo desde el otro lado del comedor, que es
 * exactamente cómo se usa esta pantalla.
 *
 * EL COLOR VA EN EL DISCO Y NO EN EL FONDO DE LA FICHA. Antes toda la ficha llevaba un
 * lavado del color de estado, y con veinte mesas la pantalla se volvía un mosaico donde
 * ningún estado destacaba porque todos gritaban igual. Concentrado en un disco de 44px
 * sobre mueble gris, el color se lee más y molesta menos — y encima el disco va a
 * relleno pleno con texto blanco, que da mucho más contraste que un lavado al 8%.
 *
 * EL ESTADO SIEMPRE CON LETRAS, debajo del mueble. Los tres tonos están casi a la misma
 * luminosidad: para alguien que no distingue verde de rojo son el mismo gris. La
 * etiqueta no es decoración, es lo que hace accesible la pantalla.
 */

/** Relleno del disco. Pleno, no lavado: el número va en blanco encima. */
function colorDisco(state: MeseroTableState): string {
  switch (state) {
    case "libre":
      return "bg-success text-success-foreground";
    case "por-imprimir":
      return "bg-warning text-warning-foreground";
    case "mia":
    case "ocupada":
      return "bg-occupied text-occupied-foreground";
    case "ajena":
      // Ocupada por otro mesero: gris, porque no hay nada que hacer con ella.
      return "bg-muted-foreground/60 text-white";
    default:
      return "bg-muted text-muted-foreground";
  }
}

/** Fondo y borde de la ficha entera. El lavado del estado, no el tono pleno. */
function colorFicha(state: MeseroTableState): string {
  switch (state) {
    case 'libre':
      return 'bg-success-surface border-success/30';
    case 'por-imprimir':
      return 'bg-warning-surface border-warning/40';
    case 'mia':
    case 'ocupada':
      return 'bg-occupied-surface border-occupied/30';
    default:
      // Ajena: gris. Es la única que no se puede tocar y el color la invitaría.
      return 'bg-muted border-border';
  }
}

/** El mueble, teñido bajito para que no compita con el disco. */
function colorMueble(state: MeseroTableState): string {
  switch (state) {
    case 'libre':
      return 'text-success/45';
    case 'por-imprimir':
      return 'text-warning/45';
    case 'mia':
    case 'ocupada':
      return 'text-occupied/40';
    default:
      return 'text-muted-foreground/50';
  }
}

/** Color del texto que nombra el estado, debajo del mueble. */
function colorEstado(state: MeseroTableState): string {
  switch (state) {
    case "libre":
      return "text-success";
    case "por-imprimir":
      return "text-warning";
    case "mia":
    case "ocupada":
      return "text-occupied";
    default:
      return "text-muted-foreground";
  }
}

export function TableTile({
  room,
  label,
  puestos,
  state,
  stateText,
  figure,
  tiempo,
  detail,
  insignia,
  href,
  onClick,
  disabled,
}: {
  /** El salón, DENTRO de la ficha: "Mesa 3" existe en más de un salón. */
  room: string;
  /** El número o nombre de la mesa. Va dentro del disco. */
  label: string;
  /** Cuántos puestos tiene: define cuántas sillas se dibujan y la forma del tablero. */
  puestos?: number | null;
  state: MeseroTableState;
  /** Pisa la etiqueta del estado, ej. el nombre del mesero que la atiende. */
  stateText?: string;
  /** La cifra: el total abierto de la mesa. */
  figure?: ReactNode;
  /**
   * Cuánto lleva ocupada, ya formateado ("1 h 18"). Va junto a la cifra, con reloj.
   *
   * SIN COLOR a propósito: el ámbar ya significa "hay algo por imprimir" y el rojo
   * "ocupada". Teñir una mesa lenta metería un cuarto significado sobre los mismos tres
   * tonos y rompería el código de color de toda la app. El reloj y el número bastan.
   */
  tiempo?: string | null;
  /** Una línea más de contexto: mesero, cuántas cuentas, qué falta por enviar. */
  detail?: ReactNode;
  /** Píldora sobre el mueble, para lo urgente ("2 por enviar"). */
  insignia?: { texto: string; icono?: NombreIcono };
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  const interactivo = !disabled && (Boolean(href) || Boolean(onClick));

  const contenido = (
    <>
      {/* El salón arriba: se lee ANTES de tocar, y está donde el dedo va a caer. */}
      {/* Deja sitio a la píldora de la esquina para que no la tape. */}
      <span
        className={cn(
          "rotulo w-full truncate text-[0.625rem]",
          insignia && "pr-16",
        )}
      >
        {room}
      </span>

      {/* ── El mueble ─────────────────────────────────────────────────────── */}
      <span className="relative flex h-[4.25rem] w-full flex-1 items-center justify-center">
        <FormaMesa
          puestos={puestos ?? 4}
          className={cn('max-h-[4.25rem] w-auto max-w-full', colorMueble(state))}
        />

        {/* El disco con el número, centrado sobre el tablero. */}
        <span
          className={cn(
            "font-heading absolute flex size-10 items-center justify-center rounded-full text-[0.9375rem] font-extrabold tracking-tight shadow-[var(--sombra-1)]",
            colorDisco(state),
          )}
        >
          <span className="max-w-[2.4rem] truncate px-0.5">{label}</span>
        </span>

      </span>

      {/* ── El pie ────────────────────────────────────────────────────────── */}
      <span className="flex w-full flex-col items-center gap-0.5 text-center">
        <span className="flex w-full items-center justify-center gap-1.5">
          <span
            className={cn(
              "font-button min-w-0 truncate text-[0.6875rem] font-bold tracking-[0.05em] uppercase",
              colorEstado(state),
            )}
          >
            {stateText ?? TABLE_STATE_LABEL[state]}
          </span>

          {puestos ? (
            <>
              <span aria-hidden className="text-muted-foreground/50 text-[0.6875rem]">
                ·
              </span>
              <span className="text-muted-foreground flex shrink-0 items-center gap-0.5 text-[0.6875rem] font-bold">
                <Icono nombre="persona" tamano="0.9em" />
                <span aria-hidden>{puestos}</span>
                <span className="sr-only">
                  {puestos} {puestos === 1 ? "puesto" : "puestos"}
                </span>
              </span>
            </>
          ) : null}
        </span>

        {/* Las ranuras no colapsan: es lo que mantiene todas las fichas del mismo alto
            y los totales alineados entre columnas. */}
        <span className="flex min-h-[1.15rem] items-baseline justify-center gap-1.5">
          <span className="cifra text-[0.8125rem]">{figure}</span>
          {tiempo ? (
            <span className="text-muted-foreground flex shrink-0 items-center gap-0.5 text-[0.6875rem] font-semibold tabular-nums">
              <Icono nombre="reloj" tamano="0.9em" />
              <span aria-hidden>{tiempo}</span>
              <span className="sr-only">lleva {tiempo}</span>
            </span>
          ) : null}
        </span>
        <span className="text-muted-foreground min-h-[0.95rem] w-full truncate text-[0.6875rem]">
          {detail}
        </span>
      </span>
    </>
  );

  const insigniaEl = insignia ? (
    /*
     * Lo urgente va en la esquina superior derecha de la FICHA, no montado sobre el
     * mueble: ahí chocaba con el disco del número en pantallas angostas. Es el único
     * elemento que rompe la cuadrícula, y por eso salta.
     */
    <span className="bg-[var(--marca-600)] font-button absolute top-2 right-2 inline-flex h-6 max-w-[calc(100%-1rem)] items-center gap-1 rounded-full px-2 text-[0.625rem] font-bold text-white shadow-[var(--sombra-1)]">
      {insignia.icono ? <Icono nombre={insignia.icono} tamano="0.85em" /> : null}
      <span className="truncate">{insignia.texto}</span>
    </span>
  ) : null;

  const clases = cn(
    "relative flex h-full min-h-[10.25rem] w-full flex-col items-center gap-1 rounded-[var(--r-md)] border p-3",
    colorFicha(state),
    interactivo && "tarjeta-tocable cursor-pointer",
    interactivo &&
      "outline-none focus-visible:ring-4 focus-visible:ring-[var(--marca-200)] focus-visible:border-[var(--marca-400)]",
    disabled && "opacity-60",
  );

  if (href && !disabled) {
    return (
      <Link href={href} className={clases}>
        {insigniaEl}
        {contenido}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} disabled={disabled} className={clases}>
      {insigniaEl}
      {contenido}
    </button>
  );
}
