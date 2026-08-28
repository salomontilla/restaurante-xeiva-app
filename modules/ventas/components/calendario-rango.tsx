"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Icono } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/**
 * El selector de rango a medida.
 *
 * POR QUÉ NO SE USA `<input type="date">`. Porque su calendario lo dibuja el sistema
 * operativo y no se puede diseñar: en Windows sale la cuadrícula gris de siempre, en
 * Android otra distinta y en iPhone una rueda. No hay forma de que se parezca al resto de
 * la aplicación, y además NO deja marcar un RANGO — hay que abrirlo dos veces y llevar en
 * la cabeza qué fecha pusiste en el otro campo.
 *
 * Este es un mes en rejilla con la selección pintada de extremo a extremo: el primer
 * toque fija el inicio, el segundo el final, y entre medias se ve el tramo completo. Que
 * es lo que se está eligiendo de verdad.
 *
 * Sigue navegando por URL (`?desde=&hasta=`), así que el estado vive en la dirección y la
 * página se puede compartir o recargar sin perder el rango.
 */

const DIAS = ["L", "M", "X", "J", "V", "S", "D"];

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/**
 * Fechas en texto plano `YYYY-MM-DD`, nunca `Date`.
 *
 * Una jornada es un DÍA DE CALENDARIO, no un instante. En cuanto se mete un `Date` de por
 * medio aparece la zona horaria: `new Date("2026-08-27")` se interpreta como medianoche
 * UTC y en Colombia (UTC-5) se convierte en el 26. El bug clásico de "el reporte muestra
 * un día menos".
 */
function aTexto(anio: number, mes: number, dia: number): string {
  return `${anio}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

function partes(texto: string): { anio: number; mes: number; dia: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  if (!m) return null;
  return { anio: Number(m[1]), mes: Number(m[2]) - 1, dia: Number(m[3]) };
}

/** Cuántos días tiene un mes. El día 0 del siguiente es el último de este. */
function diasDelMes(anio: number, mes: number): number {
  return new Date(anio, mes + 1, 0).getDate();
}

/** Qué día de la semana cae el 1, con la semana empezando en LUNES. */
function primerDiaSemana(anio: number, mes: number): number {
  return (new Date(anio, mes, 1).getDay() + 6) % 7;
}

function formatoCorto(texto: string): string {
  const p = partes(texto);
  if (!p) return texto;
  return `${p.dia} ${MESES[p.mes].slice(0, 3)}`;
}

/** La fecha de HOY según el reloj del navegador, en texto `YYYY-MM-DD`. */
function hoy(): string {
  const d = new Date();
  return aTexto(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Vuelve el rango al día de hoy.
 *
 * Vive fuera del calendario Y dentro: fuera es la salida rápida cuando uno se perdió
 * entre rangos; dentro es la forma de volver al mes actual sin cerrar la hoja.
 *
 * ES DE CLIENTE por la zona horaria: calcular "hoy" en el servidor da el día
 * equivocado a partir de las 7 de la noche, porque el contenedor corre en UTC y
 * Colombia está cinco horas atrás.
 */
export function BotonHoy({ className }: { className?: string }) {
  const router = useRouter();
  const d = hoy();

  return (
    <button
      type="button"
      onClick={() => router.push(`/admin/ventas?desde=${d}&hasta=${d}`)}
      title="Deja el rango en el día de hoy"
      className={cn(
        "font-button flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[0.8125rem] font-bold transition-colors",
        "border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground border",
        className,
      )}
    >
      <Icono nombre="hoy" tamano="1rem" />
      Hoy
    </button>
  );
}

export function CalendarioRango({ desde, hasta }: { desde: string; hasta: string }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);

  // Lo que se está eligiendo dentro de la hoja, todavía sin aplicar.
  const [inicio, setInicio] = useState(desde);
  const [fin, setFin] = useState(hasta);

  const base = partes(desde) ?? partes(hasta);
  const [mesVisible, setMesVisible] = useState({
    anio: base?.anio ?? new Date().getFullYear(),
    mes: base?.mes ?? new Date().getMonth(),
  });

  const celdas = useMemo(() => {
    const { anio, mes } = mesVisible;
    const huecos = primerDiaSemana(anio, mes);
    const total = diasDelMes(anio, mes);

    return [
      ...Array.from({ length: huecos }, () => null),
      ...Array.from({ length: total }, (_, i) => i + 1),
    ];
  }, [mesVisible]);

  function tocarDia(dia: number) {
    const texto = aTexto(mesVisible.anio, mesVisible.mes, dia);

    // Primer toque, o empezar de nuevo cuando ya hay un rango cerrado.
    if (!inicio || (inicio && fin)) {
      setInicio(texto);
      setFin("");
      return;
    }

    // Segundo toque: si cae antes del inicio, se invierte en vez de rechazarlo. Nadie
    // quiere que le digan "esa fecha es anterior"; quiere que funcione.
    if (texto < inicio) {
      setFin(inicio);
      setInicio(texto);
    } else {
      setFin(texto);
    }
  }

  function mover(delta: number) {
    setMesVisible((m) => {
      const nuevo = m.mes + delta;
      if (nuevo < 0) return { anio: m.anio - 1, mes: 11 };
      if (nuevo > 11) return { anio: m.anio + 1, mes: 0 };
      return { anio: m.anio, mes: nuevo };
    });
  }

  function aplicar() {
    const a = inicio;
    const b = fin || inicio;
    if (!a) return;
    setAbierto(false);
    router.push(`/admin/ventas?desde=${a}&hasta=${b}`);
  }

  const finReal = fin || inicio;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setInicio(desde);
          setFin(hasta);
          setAbierto(true);
        }}
        className="hundido hover:bg-accent font-button flex h-12 items-center gap-2.5 rounded-[var(--r-sm)] px-4 text-left transition-colors"
      >
        <span className="text-muted-foreground shrink-0">
          <Icono nombre="rango_fechas" tamano="1.25rem" />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="rotulo text-[0.5625rem]">Rango a medida</span>
          <span className="text-[0.8125rem] font-bold">
            {formatoCorto(desde)} — {formatoCorto(hasta)}
          </span>
        </span>
        <span aria-hidden className="text-muted-foreground ml-1 shrink-0">
          <Icono nombre="abajo" tamano="0.9rem" />
        </span>
      </button>

      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Elegir un rango</DialogTitle>
            <DialogDescription>
              Toca el primer día y luego el último. Solo se cuentan las jornadas con ventas.
            </DialogDescription>
          </DialogHeader>

          {/* ── Mes y navegación ─────────────────────────────────────────── */}
          <div className="flex items-center justify-between gap-2">
            <Button variant="ghost" size="icon" onClick={() => mover(-1)}>
              <Icono nombre="atras" titulo="Mes anterior" tamano="0.85em" />
            </Button>

            <span className="font-heading text-base font-bold capitalize">
              {MESES[mesVisible.mes]} {mesVisible.anio}
            </span>

            <Button variant="ghost" size="icon" onClick={() => mover(1)}>
              <Icono nombre="adelante" titulo="Mes siguiente" tamano="0.85em" />
            </Button>
          </div>

          {/* Reiniciar sin salir de la hoja: vuelve al mes de hoy y lo deja marcado. */}
          <Button
            variant="ghost"
            size="sm"
            className="self-center"
            onClick={() => {
              const d = hoy();
              const p = partes(d)!;
              setMesVisible({ anio: p.anio, mes: p.mes });
              setInicio(d);
              setFin("");
            }}
          >
            <Icono nombre="hoy" />
            Reiniciar a hoy
          </Button>

          {/* ── La rejilla ───────────────────────────────────────────────── */}
          <div className="hundido p-2">
            <div className="mb-1 grid grid-cols-7">
              {DIAS.map((d, i) => (
                <span key={i} className="rotulo py-1 text-center text-[0.5625rem]">
                  {d}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-0.5">
              {celdas.map((dia, i) => {
                if (dia === null) return <span key={`h${i}`} />;

                const texto = aTexto(mesVisible.anio, mesVisible.mes, dia);
                const esInicio = texto === inicio;
                const esFin = texto === finReal;
                const dentro = Boolean(inicio && finReal && texto > inicio && texto < finReal);

                return (
                  <button
                    key={texto}
                    type="button"
                    onClick={() => tocarDia(dia)}
                    aria-pressed={esInicio || esFin}
                    className={cn(
                      "font-button relative flex h-10 items-center justify-center text-[0.8125rem] font-bold transition-colors",
                      // El tramo intermedio se pinta de fondo continuo, sin redondear por
                      // dentro: es lo que hace que se lea como UN rango y no como días
                      // sueltos marcados.
                      dentro && "bg-[var(--marca-100)] text-[var(--marca-700)]",
                      esInicio && !esFin && "rounded-l-full bg-[var(--marca-100)]",
                      esFin && !esInicio && "rounded-r-full bg-[var(--marca-100)]",
                      !dentro && !esInicio && !esFin && "hover:bg-card rounded-full",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 items-center justify-center rounded-full",
                        (esInicio || esFin) &&
                          "bg-[var(--marca-600)] text-white shadow-[var(--sombra-1)]",
                      )}
                    >
                      {dia}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-muted-foreground text-center text-xs">
            {inicio ? (
              <>
                <strong className="text-foreground">{formatoCorto(inicio)}</strong>
                {finReal !== inicio ? (
                  <>
                    {" — "}
                    <strong className="text-foreground">{formatoCorto(finReal)}</strong>
                  </>
                ) : (
                  " · toca el último día"
                )}
              </>
            ) : (
              "Toca el primer día del rango"
            )}
          </p>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAbierto(false)}>
              Cancelar
            </Button>
            <Button onClick={aplicar} disabled={!inicio}>
              <Icono nombre="listo" />
              Aplicar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
