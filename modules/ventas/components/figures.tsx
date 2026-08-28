import type { ReactNode } from "react";

import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * Figuras del tablero que NO necesitan librería de gráficos.
 *
 * Viven aparte de `charts.tsx` porque ese archivo es `"use client"` desde que usa
 * Recharts: la portada del admin solo muestra `StatTile`, y si lo importara de allí se
 * traería ~100 KB de librería al navegador sin dibujar un solo gráfico.
 *
 * Estas dos son HTML y CSS, así que se renderizan en el servidor y no mandan nada.
 */

/**
 * Fila de cifras: UN bloque con columnas divididas, no N cajas sueltas.
 *
 * Eran tres o cuatro tarjetas con el mismo borde, el mismo radio y el mismo fondo que
 * las tarjetas de sección de al lado. Cuatro cajas idénticas compitiendo no tienen
 * jerarquía: obligan a leer las cuatro para encontrar la que importa, y encima se
 * confunden con los bloques que sí son otra cosa.
 *
 * Como un solo bloque, la fila se lee como una unidad —"así fue la jornada"— y las
 * divisiones internas separan sin encajonar.
 */
export function StatRow({ children }: { children: ReactNode }) {
  return (
    <div className="bg-card border-border divide-border grid divide-y overflow-hidden rounded-xl border sm:grid-flow-col sm:auto-cols-fr sm:divide-x sm:divide-y-0">
      {children}
    </div>
  );
}

/**
 * Una cifra dentro de `StatRow`.
 *
 * Sin borde ni fondo propios: el bloque ya contiene. `emphasis` levanta la cifra
 * principal con fondo hundido, que es la única diferencia que hace falta — con cuatro
 * cifras del mismo tamaño no hay nada que mirar primero.
 */
export function StatTile({
  label,
  value,
  hint,
  emphasis,
}: {
  label: string;
  value: string;
  hint?: string;
  emphasis?: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-1 p-4", emphasis ? "bg-sunken" : undefined)}>
      <span className="text-muted-foreground text-[0.7rem] font-semibold tracking-[0.08em] uppercase">
        {label}
      </span>
      {/* `cifra-titular`: proporcional, no tabular. Ver globals.css. */}
      <span className={cn("cifra-titular leading-none", emphasis ? "text-3xl" : "text-2xl")}>
        {value}
      </span>
      {hint ? <span className="text-muted-foreground text-xs">{hint}</span> : null}
    </div>
  );
}

/**
 * Reparto entre los dos métodos de pago.
 *
 * Sigue siendo HTML y no Recharts a propósito: son dos números que suman 100%. Una torta
 * de dos gajos —o un gráfico entero para dos valores— es justo lo que el catálogo de
 * anti-patrones marca como error; una barra y las dos cifras se leen mejor y pesan cero.
 *
 * Dos series, así que lleva leyenda Y etiqueta directa: la identidad nunca depende solo
 * del color.
 */
export function PaymentSplit({ cash, transfer }: { cash: number; transfer: number }) {
  const total = cash + transfer;

  if (total === 0) {
    return <p className="text-muted-foreground text-sm">Sin pagos registrados.</p>;
  }

  const cashPct = (cash / total) * 100;

  return (
    <div className="viz-root flex flex-col gap-4">
      {/* gap-[2px]: los dos rellenos no se tocan, para que el límite se lea aunque los
          colores se parezcan al imprimir en blanco y negro. */}
      <div className="flex h-8 w-full gap-[2px] overflow-hidden rounded-md">
        <div
          className="transition-opacity hover:opacity-80"
          style={{ width: `${cashPct}%`, backgroundColor: "var(--viz-series-1)" }}
          title={`Efectivo · ${formatMoney(cash)}`}
        />
        <div
          className="transition-opacity hover:opacity-80"
          style={{ width: `${100 - cashPct}%`, backgroundColor: "var(--viz-series-2)" }}
          title={`Transferencia · ${formatMoney(transfer)}`}
        />
      </div>

      <div className="flex flex-col gap-2 text-sm">
        <LegendRow
          color="var(--viz-series-1)"
          label="Efectivo"
          value={formatMoney(cash)}
          pct={cashPct}
        />
        <LegendRow
          color="var(--viz-series-2)"
          label="Transferencia"
          value={formatMoney(transfer)}
          pct={100 - cashPct}
        />
      </div>
    </div>
  );
}

function LegendRow({
  color,
  label,
  value,
  pct,
}: {
  color: string;
  label: string;
  value: string;
  pct: number;
}) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: color }} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {/* El texto va en tinta del tema, nunca en el color de la serie: el cuadrito de al
          lado ya carga la identidad. */}
      <span className="font-medium tabular-nums">{value}</span>
      <span className="text-muted-foreground w-10 text-right tabular-nums">
        {Math.round(pct)}%
      </span>
    </span>
  );
}
