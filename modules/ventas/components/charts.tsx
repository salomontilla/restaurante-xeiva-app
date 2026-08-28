"use client";

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatMoney } from "@/lib/money";

import { compactMoney } from "../format";

/**
 * Gráficos del tablero de ventas, sobre Recharts.
 *
 * Antes eran divs con altura en porcentaje. Funcionaba, pero se le notaba: sin escala
 * real, sin ejes de verdad y con las etiquetas peleándose por el espacio. Recharts trae
 * la escala, el eje, el `ResponsiveContainer` y el tooltip resueltos, que es justo la
 * parte que a mano sale mal.
 *
 * Se envuelve en `ChartContainer` (components/ui/chart.tsx, de shadcn) porque traduce un
 * `ChartConfig` a variables CSS `--color-<clave>`: así los colores siguen viniendo de la
 * paleta validada y no quedan hardcodeados dentro de cada gráfico.
 *
 * `StatTile` y `PaymentSplit` viven en `figures.tsx`: no necesitan Recharts y así la
 * portada del admin no se trae la librería solo para pintar tres números.
 *
 * LOS COLORES SIGUEN SIENDO LOS VALIDADOS. `--viz-series-1` y `--viz-series-2` están
 * SEPARADOS de los de estado a propósito: verde/ámbar/rojo significan "mesa libre / por
 * imprimir / ocupada", así que una barra verde se leería como estado y no como dato.
 */

const CONFIG_JORNADA = {
  total: { label: "Ventas", color: "var(--viz-series-1)" },
} satisfies ChartConfig;

/**
 * Ventas por jornada.
 *
 * BARRAS, no líneas, y es una decisión del dominio: el restaurante abre solo domingos y
 * festivos. Una línea uniría dos domingos con una pendiente que atraviesa cinco días en
 * que el local estuvo cerrado, insinuando ventas que nunca existieron. Las jornadas son
 * categorías discretas, no una serie continua.
 *
 * Una sola serie, así que no lleva leyenda: el título ya la nombra. Y la única etiqueta
 * directa es la de la jornada máxima — un número sobre cada barra es ruido que nadie lee.
 */
export function JornadaBars({
  data,
}: {
  data: { date: string; label: string; total: number; orders: number }[];
}) {
  if (data.length === 0) {
    return <p className="text-muted-foreground text-sm">No hay ventas en este rango.</p>;
  }

  const best = data.reduce((a, b) => (b.total > a.total ? b : a));

  // Con muchas jornadas las etiquetas del eje se pisan: se muestran salteadas.
  const tickGap = data.length <= 12 ? 0 : Math.ceil(data.length / 10);

  return (
    /* `viz-root` es OBLIGATORIO aquí: los colores de serie viven en esa clase, no en
       `:root`. Sin ella `var(--viz-series-1)` no resuelve, el relleno queda inválido y
       las barras se dibujan invisibles — ejes y etiquetas sí, datos no. */
    <ChartContainer config={CONFIG_JORNADA} className="viz-root aspect-auto h-64 w-full">
      <BarChart data={data} margin={{ top: 24, right: 8, left: 8, bottom: 0 }}>
        {/* Rejilla recesiva y SÓLIDA: punteada se lee como "proyección" o "umbral". */}
        <CartesianGrid vertical={false} stroke="var(--viz-grid)" />

        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={{ stroke: "var(--viz-baseline)" }}
          tickMargin={8}
          minTickGap={tickGap}
          interval="preserveStartEnd"
        />

        {/* El eje da la escala: sin él, una barra alta dice "más que las otras" pero no
            cuánto. En millones no cabe la cifra completa, de ahí el formato compacto. */}
        <YAxis
          tickLine={false}
          axisLine={false}
          width={56}
          tickFormatter={compactMoney}
        />

        <ChartTooltip
          cursor={{ fill: "var(--viz-track)" }}
          content={
            <ChartTooltipContent
              labelKey="label"
              formatter={(value, _name, item) => (
                <span className="flex w-full justify-between gap-4">
                  <span>{formatMoney(Number(value))}</span>
                  <span className="text-muted-foreground">
                    {item?.payload?.orders} pedidos
                  </span>
                </span>
              )}
            />
          }
        />

        {/* Sin animación de entrada: el admin carga dentro de una tarea, y ver crecer
            las barras en cada visita es decoración que además retrasa la lectura. */}
        <Bar
          dataKey="total"
          radius={[4, 4, 0, 0]}
          maxBarSize={56}
          isAnimationActive={false}
        >
          {data.map((point) => (
            <Cell
              key={point.date}
              fill="var(--color-total)"
              /* La jornada máxima va plena; el resto un punto por debajo, para que el
                 pico se lea sin necesidad de etiquetar todo. */
              fillOpacity={point.date === best.date ? 1 : 0.75}
            />
          ))}
          <LabelList
            dataKey="total"
            position="top"
            offset={8}
            className="fill-muted-foreground"
            fontSize={10}
            formatter={(value: unknown) =>
              Number(value) === best.total ? formatMoney(Number(value)) : ""
            }
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}

const CONFIG_RANKED = {
  value: { label: "Total", color: "var(--viz-series-1)" },
} satisfies ChartConfig;

/**
 * Barras horizontales ordenadas: magnitud por identidad (platos, salones).
 *
 * Horizontal y no vertical porque las etiquetas son nombres largos —"Bandeja Paisa",
 * "Salón Mango"— y en vertical habría que girarlas o cortarlas.
 */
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

  const rows = data.map((row) => ({
    ...row,
    display: row.sublabel ? `${row.label} · ${row.sublabel}` : row.label,
  }));

  // 36px por fila: por debajo de eso las etiquetas se tocan.
  const height = Math.max(rows.length * 36 + 16, 120);

  return (
    <ChartContainer
      config={CONFIG_RANKED}
      className="viz-root aspect-auto w-full"
      style={{ height }}
    >
      <BarChart
        data={rows}
        layout="vertical"
        margin={{ top: 0, right: 56, left: 0, bottom: 0 }}
      >
        {/* Sin rejilla: en un ranking las líneas verticales cruzan las barras y compiten
            con ellas. Cada barra ya lleva su cifra al final, que es como se compara. */}
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="display"
          tickLine={false}
          axisLine={false}
          width={170}
          tickMargin={8}
        />

        <ChartTooltip
          cursor={{ fill: "var(--viz-track)" }}
          content={
            <ChartTooltipContent
              labelKey="display"
              formatter={(value, _name, item) => (
                <span className="flex w-full justify-between gap-4">
                  <span>{formatMoney(Number(value))}</span>
                  {item?.payload?.note ? (
                    <span className="text-muted-foreground">{item.payload.note}</span>
                  ) : null}
                </span>
              )}
            />
          }
        />

        <Bar
          dataKey="value"
          fill="var(--color-value)"
          radius={[0, 4, 4, 0]}
          barSize={14}
          isAnimationActive={false}
        >
          {/* El valor al final de la barra: en un ranking se comparan cifras, no largos. */}
          <LabelList
            dataKey="value"
            position="right"
            offset={8}
            className="fill-foreground"
            fontSize={11}
            formatter={(value: unknown) => compactMoney(Number(value))}
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
