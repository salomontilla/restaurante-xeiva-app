import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * Gráficos del tablero de ventas.
 *
 * Construidos en HTML plano, sin librería de charts: son barras, y una dependencia de
 * ~100 KB para dibujar rectángulos no se paga sola. Además así funcionan en Server
 * Components y salen bien al imprimir.
 *
 * Los colores vienen de `.viz-root` (app/globals.css) y están SEPARADOS de los colores
 * de estado: verde/ámbar/rojo significan "mesa libre / por imprimir / ocupada", así que
 * una barra verde se leería como estado y no como dato. Validados con script, no a ojo.
 */

/**
 * Número grande. Cuando el dato ES el titular, no hay gráfico que valga más.
 *
 * `emphasis` levanta el dato principal del tablero; los demás quedan en segundo plano a
 * propósito, porque cuatro cifras del mismo tamaño no tienen jerarquía y obligan a leer
 * las cuatro para encontrar la que importa.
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
    <div
      className={cn(
        "flex flex-col gap-1 rounded-lg border p-4",
        emphasis ? "bg-muted/50" : "bg-card",
      )}
    >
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
 * Ventas por jornada.
 *
 * BARRAS, no líneas, y es una decisión del dominio: el restaurante abre solo domingos y
 * festivos. Una línea uniría dos domingos con una pendiente que atraviesa cinco días en
 * que el local estuvo cerrado, insinuando ventas que nunca existieron. Las jornadas son
 * categorías discretas, no una serie continua.
 *
 * Una sola serie, así que no lleva leyenda: el título ya la nombra.
 */
export function JornadaBars({
  data,
}: {
  data: { date: string; label: string; total: number; orders: number }[];
}) {
  if (data.length === 0) {
    return <p className="text-muted-foreground text-sm">No hay ventas en este rango.</p>;
  }

  const max = Math.max(...data.map((d) => d.total));
  const best = data.reduce((a, b) => (b.total > a.total ? b : a));
  // Con muchas jornadas las etiquetas se pisan; se muestran salteadas.
  const labelEvery = data.length <= 14 ? 1 : Math.ceil(data.length / 10);

  return (
    <div className="viz-root flex flex-col gap-2">
      <div className="flex gap-3">
        {/*
         * Escala del eje: sin ella una barra alta no dice cuánto, solo "más que las
         * otras". Tres marcas bastan — una por cada línea de la rejilla.
         */}
        <div
          aria-hidden
          className="flex h-56 w-14 shrink-0 flex-col justify-between pt-6 text-right text-[10px] tabular-nums"
          style={{ color: "var(--viz-muted)" }}
        >
          <span>{compactMoney(max)}</span>
          <span>{compactMoney(max / 2)}</span>
          <span>0</span>
        </div>

        {/* pt-6 reserva el espacio de la etiqueta directa; la rejilla y las barras se
            alinean al área que queda debajo, no al contenedor completo. */}
        <div className="relative h-56 min-w-0 flex-1 pt-6">
          {/* Rejilla recesiva: referencia, no protagonista. */}
          <div aria-hidden className="absolute inset-x-0 top-6 bottom-0">
            <div
              className="absolute inset-x-0 top-0 border-t"
              style={{ borderColor: "var(--viz-grid)" }}
            />
            <div
              className="absolute inset-x-0 top-1/2 border-t"
              style={{ borderColor: "var(--viz-grid)" }}
            />
          </div>

          <div className="relative flex h-full items-end gap-[2px]">
            {data.map((point) => {
              const height = max > 0 ? (point.total / max) * 100 : 0;
              const isBest = point.date === best.date;

              return (
                <div
                  key={point.date}
                  className="group relative flex flex-1 flex-col justify-end"
                >
                  {/* Etiqueta directa solo en el máximo: un número sobre cada barra es ruido. */}
                  {isBest ? (
                    <span className="text-muted-foreground absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-medium whitespace-nowrap tabular-nums">
                      {formatMoney(point.total)}
                    </span>
                  ) : null}

                  {/* Extremo redondeado arriba y anclado a la base: la barra nace en el
                      eje, no flota. */}
                  <div
                    className="rounded-t-[4px] transition-opacity group-hover:opacity-75"
                    style={{
                      height: `${Math.max(height, 1)}%`,
                      backgroundColor: "var(--viz-series-1)",
                    }}
                  />

                  {/* Tooltip solo con CSS: no hace falta JavaScript para esto. */}
                  <div
                    role="tooltip"
                    className="bg-foreground text-background pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md px-2 py-1 text-xs whitespace-nowrap group-hover:block"
                  >
                    {point.label} · {formatMoney(point.total)} · {point.orders} pedidos
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <div aria-hidden className="w-14 shrink-0" />
        <div className="min-w-0 flex-1">
          <div
            aria-hidden
            className="border-t"
            style={{ borderColor: "var(--viz-baseline)" }}
          />
          <div className="mt-1 flex gap-[2px]">
            {data.map((point, index) => (
              <span
                key={point.date}
                className="flex-1 truncate text-center text-[10px]"
                style={{ color: "var(--viz-muted)" }}
              >
                {index % labelEvery === 0 ? point.label : " "}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Barras horizontales ordenadas: magnitud por identidad (platos, salones). */
export function RankedBars({
  data,
  emptyMessage = "Sin datos en este rango.",
}: {
  data: { key: string; label: string; sublabel?: string | null; value: number; note?: string }[];
  emptyMessage?: string;
}) {
  if (data.length === 0) {
    return <p className="text-muted-foreground text-sm">{emptyMessage}</p>;
  }

  const max = Math.max(...data.map((d) => d.value));

  return (
    <ul className="viz-root flex flex-col gap-3">
      {data.map((row) => (
        <li key={row.key} className="group flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium">
              {row.label}
              {row.sublabel ? (
                <span className="text-muted-foreground font-normal"> · {row.sublabel}</span>
              ) : null}
            </span>
            <span className="shrink-0 tabular-nums">
              {row.note ? (
                <span className="text-muted-foreground">{row.note} · </span>
              ) : null}
              <span className="font-medium">{formatMoney(row.value)}</span>
            </span>
          </div>
          {/* La pista muestra cuánto falta para el máximo: sin ella, la barra más corta
              no tiene contra qué compararse. */}
          <div
            className="h-2 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: "var(--viz-track)" }}
          >
            <div
              className="h-full rounded-full transition-opacity group-hover:opacity-75"
              style={{
                width: `${max > 0 ? Math.max((row.value / max) * 100, 1) : 0}%`,
                backgroundColor: "var(--viz-series-1)",
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Reparto entre los dos métodos de pago.
 *
 * Dos series, así que lleva leyenda Y etiqueta directa: la identidad nunca depende solo
 * del color. No es una torta — comparar dos ángulos es más difícil que comparar dos
 * longitudes sobre la misma línea.
 */
export function PaymentSplit({ cash, transfer }: { cash: number; transfer: number }) {
  const total = cash + transfer;

  if (total === 0) {
    return <p className="text-muted-foreground text-sm">Sin pagos registrados.</p>;
  }

  const cashPct = (cash / total) * 100;

  return (
    <div className="viz-root flex flex-col gap-4">
      {/* gap-[2px]: los dos rellenos no se tocan, para que el límite entre ellos se lea
          aunque los colores se parezcan al imprimir en blanco y negro. */}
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

/** `1250000` → `"$1,3 M"`. Para el eje, donde no cabe la cifra completa. */
function compactMoney(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toLocaleString("es-CO", { maximumFractionDigits: 1 })} M`;
  }
  if (value >= 1_000) {
    return `$${Math.round(value / 1_000)}k`;
  }
  return `$${Math.round(value)}`;
}
