"use client";

import {
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
  type ChartOptions,
  type ScriptableContext,
  type TooltipItem,
} from "chart.js";
import { useMemo, useSyncExternalStore } from "react";
import { Bar } from "react-chartjs-2";

import { formatMoney } from "@/lib/money";

/**
 * Gráficas del tablero de ventas.
 *
 * SOLO SE REGISTRA LO QUE SE USA. Chart.js obliga a declarar controladores, escalas y
 * complementos uno por uno, y esa fricción es su mejor propiedad: importar
 * `chart.js/auto` traería líneas, radares, tortas y escalas logarítmicas que esta app no
 * dibuja nunca. Con este registro explícito, lo que baja al navegador son barras y nada
 * más.
 *
 * NO se registra `Legend`: ninguna gráfica tiene más de una serie, y una leyenda de un
 * solo elemento repite el título del bloque.
 */
ChartJS.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);
ChartJS.defaults.font.size = 12;

/**
 * Lee los colores del sistema de diseño una sola vez.
 *
 * Chart.js pinta sobre un `<canvas>` con la API 2D, y un canvas NO resuelve
 * `var(--graf-1)`: eso es CSS. Hay que convertir la variable a su valor real antes de
 * pasarla, y `getComputedStyle` solo existe en el navegador.
 *
 * La alternativa —escribir los hexadecimales aquí— crearía una segunda fuente de verdad
 * para la paleta, y a la primera vez que se ajuste un tono en `design-system.css` las
 * gráficas se quedarían con el viejo sin que nadie lo note.
 *
 * Se resuelve con `useSyncExternalStore` y no con `useEffect` + `setState`: el color del
 * tema es un valor EXTERNO a React que además nunca cambia en esta app. Leerlo en un
 * efecto y guardarlo en estado provocaría un render en cascada por gráfica.
 */
let cacheColores: Record<string, string> | null = null;

function leerColores(): Record<string, string> {
  if (cacheColores) return cacheColores;

  const raiz = getComputedStyle(document.documentElement);
  const leer = (n: string) => raiz.getPropertyValue(n).trim();

  // `font.family` va a parar a `ctx.font`, que tampoco entiende variables CSS.
  ChartJS.defaults.font.family = leer("--fuente-cuerpo") || "system-ui, sans-serif";
  ChartJS.defaults.color = leer("--graf-texto") || "#8b90a0";

  cacheColores = {
    serie: leer("--graf-1"),
    serieSuave: leer("--graf-1-suave"),
    rejilla: leer("--graf-rejilla"),
    texto: leer("--graf-texto"),
    eje: leer("--graf-eje"),
  };

  return cacheColores;
}

/** El tema no cambia en esta app, así que no hay a qué suscribirse. */
const sinSuscripcion = () => () => {};

function useColores(): Record<string, string> | null {
  // En el servidor devuelve `null` y se pinta el hueco; al hidratar, los valores reales.
  return useSyncExternalStore(sinSuscripcion, leerColores, () => null);
}

/** Un hueco del alto correcto mientras se resuelven los colores del tema. */
function Cargando({ alto }: { alto: number }) {
  return <div className="hundido w-full animate-pulse" style={{ height: alto }} />;
}

/**
 * Ventas por jornada.
 *
 * BARRAS, NO LÍNEAS, y es una decisión del dominio que no se toca por estética: el
 * restaurante abre solo domingos y festivos. Una línea uniría dos domingos con una
 * pendiente que atraviesa cinco días con el local cerrado, insinuando ventas que nunca
 * existieron. Las jornadas son categorías discretas, no una serie continua.
 *
 * Lo que sí cambió es TODO lo demás. La versión anterior tenía marco, ejes con línea,
 * rejilla vertical y una etiqueta por barra: el aspecto de una hoja de cálculo pegada en
 * una diapositiva. Ahora:
 *
 *   · una sola serie en índigo con DEGRADADO vertical que se desvanece hacia la base,
 *     que es lo que integra el dibujo en la tarjeta en vez de dejarlo pegado encima
 *   · sin rejilla vertical y sin líneas de eje; solo cuatro guías horizontales tenues
 *   · barras finas, muy separadas y de esquinas redondeadas
 *   · ninguna cifra sobre las barras: la del máximo se dice con palabras debajo
 */
export function JornadaBars({
  data,
}: {
  data: { date: string; label: string; total: number; orders: number }[];
}) {
  const colores = useColores();

  const maximo = useMemo(
    () => (data.length > 0 ? data.reduce((a, b) => (b.total > a.total ? b : a)) : null),
    [data],
  );

  if (data.length === 0) {
    return <p className="text-muted-foreground py-8 text-center text-sm">No hay ventas en este rango.</p>;
  }

  if (!colores) return <Cargando alto={280} />;

  const opciones: ChartOptions<"bar"> = {
    /*
     * `responsive` + `maintainAspectRatio: false` es lo que hace que la gráfica llene el
     * contenedor en CUALQUIER ancho. Con la relación de aspecto fija —el defecto— la
     * gráfica impone su propio alto y en un celular se vuelve una franja de 80px.
     */
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 650, easing: "easeOutQuart" },
    layout: { padding: { top: 8 } },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#1d2130",
        padding: 12,
        cornerRadius: 12,
        titleFont: { weight: 700, size: 12 },
        bodyFont: { size: 13 },
        displayColors: false,
        // El tooltip ENRIQUECE; nunca es la única forma de leer un valor: cada gráfica
        // conserva su tabla equivalente debajo.
        callbacks: {
          label: (ctx: TooltipItem<"bar">) => {
            const fila = data[ctx.dataIndex];
            return `${formatMoney(fila.total)} · ${fila.orders} ${fila.orders === 1 ? "pedido" : "pedidos"}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: colores.texto, font: { size: 11 }, padding: 6 },
      },
      y: {
        beginAtZero: true,
        grid: { color: colores.rejilla },
        border: { display: false },
        ticks: {
          color: colores.texto,
          font: { size: 11 },
          padding: 10,
          maxTicksLimit: 5,
          // Miles abreviados: "1.2M" en vez de "1.240.000" en la marca del eje.
          callback: (v) => abreviar(Number(v)),
        },
      },
    },
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="h-70 w-full">
        <Bar
          data={{
            labels: data.map((d) => d.label),
            datasets: [
              {
                label: "Venta",
                data: data.map((d) => d.total),
                /*
                 * El degradado se construye sobre el lienzo, no en CSS: `backgroundColor`
                 * acepta una función que recibe el contexto del dibujo. Se guarda el
                 * alto del área para no recalcularlo en cada repintado, y se devuelve el
                 * color plano en el primer render, cuando `chartArea` todavía no existe.
                 */
                backgroundColor: (ctx: ScriptableContext<"bar">) => {
                  const { ctx: lienzo, chartArea } = ctx.chart;
                  if (!chartArea) return colores.serie;
                  const g = lienzo.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                  g.addColorStop(0, colores.serie);
                  g.addColorStop(1, colores.serieSuave);
                  return g;
                },
                borderRadius: { topLeft: 10, topRight: 10, bottomLeft: 2, bottomRight: 2 },
                borderSkipped: false,
                hoverBackgroundColor: colores.serie,
                // Barras finas y muy separadas: pegadas se leen como un histograma
                // continuo, y esto son días sueltos.
                categoryPercentage: 0.62,
                barPercentage: 0.9,
                maxBarThickness: 34,
              },
            ],
          }}
          options={opciones}
        />
      </div>

      {maximo ? (
        <p className="text-muted-foreground text-xs">
          Jornada más alta: <strong className="text-foreground">{maximo.label}</strong> con{" "}
          {formatMoney(maximo.total)}.
        </p>
      ) : null}
    </div>
  );
}

/**
 * Ranking: los platos y salones que más venden.
 *
 * YA NO ES UNA GRÁFICA. Es una lista con una barra de progreso por fila, dibujada con
 * HTML y CSS.
 *
 * El cambio no es cosmético. Un gráfico de barras horizontales necesitaba un lienzo, un
 * eje, marcas y un tooltip para decir lo mismo que aquí se lee directo: el nombre, la
 * cifra y qué tan lejos está del primero. Además las etiquetas largas —"Bandeja Paisa ·
 * Media porción"— obligaban a reservarles un ancho fijo que en un celular dejaba las
 * barras en dos centímetros.
 *
 * Como lista se lee de un vistazo, no depende del color para nada, se puede seleccionar
 * y copiar, y no cuesta ni un byte de JavaScript.
 */
export function RankedBars({
  data,
  emptyMessage = "Sin datos en este rango.",
}: {
  data: { key: string; label: string; sublabel?: string | null; value: number; note?: string }[];
  emptyMessage?: string;
}) {
  if (data.length === 0) {
    return <p className="text-muted-foreground py-6 text-center text-sm">{emptyMessage}</p>;
  }

  const tope = Math.max(...data.map((r) => r.value), 1);

  return (
    <ol className="flex flex-col gap-3">
      {data.map((fila, i) => {
        const pct = Math.max((fila.value / tope) * 100, 2);

        return (
          <li key={fila.key} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="flex min-w-0 items-baseline gap-2">
                {/* El puesto en el ranking: el dato que hace que esto sea un ranking y
                    no una lista cualquiera. */}
                <span className="rotulo w-4 shrink-0 text-right">{i + 1}</span>
                <span className="truncate text-sm font-bold">{fila.label}</span>
                {fila.sublabel ? (
                  <span className="text-muted-foreground truncate text-xs">{fila.sublabel}</span>
                ) : null}
              </span>

              <span className="flex shrink-0 items-baseline gap-2">
                {fila.note ? (
                  <span className="text-muted-foreground text-xs">{fila.note}</span>
                ) : null}
                <span className="cifra text-sm">{formatMoney(fila.value)}</span>
              </span>
            </div>

            {/* La barra es decorativa: la cifra exacta ya está escrita arriba. Por eso
                va oculta a los lectores de pantalla, que si no leerían dos veces. */}
            <span aria-hidden className="bg-muted h-2 w-full overflow-hidden rounded-full">
              <span
                className="block h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.2,0,0,1)]"
                style={{
                  width: `${pct}%`,
                  background:
                    "linear-gradient(90deg, var(--graf-1) 0%, color-mix(in oklch, var(--graf-1), white 35%) 100%)",
                }}
              />
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Abrevia una cifra para la marca de un eje.
 *
 * En el eje no cabe "1.240.000" sin girar la etiqueta, y una etiqueta girada obliga a
 * ladear la cabeza. El valor exacto está en el tooltip y en la tabla de abajo, que es
 * donde se va a leer cuando importe el peso.
 */
function abreviar(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(n);
}
