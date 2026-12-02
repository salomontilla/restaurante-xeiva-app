/** Formato compacto para ejes y etiquetas, donde no cabe la cifra completa. */

/** Clave estable para agrupar pedidos cerrados sin mesero asignado. */
export const SIN_MESERO_KEY = "__sin_mesero__";

/** Fecha actual (`YYYY-MM-DD`) en la zona horaria de Colombia (`America/Bogota`). */
export function getTodayBogota(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
  }).format(now);
}

/** Verdadero cuando el rango seleccionado corresponde a un único día (`from === to`). */
export function isSingleDayRange(from: string, to: string): boolean {
  return Boolean(from) && from === to;
}

/** Verdadero estrictamente cuando el rango seleccionado es un solo día y coincide con hoy en Bogotá. */
export function isTodayRange(from: string, to: string, now?: Date): boolean {
  return from === to && from === getTodayBogota(now);
}

/** `1250000` → `"$1,3 M"`. */
export function compactMoney(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toLocaleString("es-CO", { maximumFractionDigits: 1 })} M`;
  }
  if (value >= 1_000) {
    return `$${Math.round(value / 1_000)}k`;
  }
  return `$${Math.round(value)}`;
}

/**
 * La mediana de una lista de números. Con un número par de elementos, el promedio de los
 * dos del medio.
 *
 * Se usa en vez del promedio en todo lo que mide tiempo de mesa: con los datos reales el
 * promedio da 23 horas y la mediana 2 minutos, porque unos pocos pedidos que nadie cerró
 * arrastran la suma. La mediana describe la mesa; el promedio describe el olvido.
 */
export function mediana(valores: number[]): number | null {
  if (valores.length === 0) return null;

  // Se ordena una copia: quien llama no espera que su arreglo cambie de orden.
  const ordenados = [...valores].sort((a, b) => a - b);
  const medio = Math.floor(ordenados.length / 2);

  return ordenados.length % 2 === 1
    ? ordenados[medio]
    : Math.round((ordenados[medio - 1] + ordenados[medio]) / 2);
}

/**
 * `95` → `"1 h 35"`.
 *
 * Mismo formato que el cronómetro de las mesas (`tiempo-mesa.ts`) para que las dos
 * pantallas se lean igual: el dueño ve "1 h 05" en Caja y "1 h 05" en el informe.
 */
export function formatearMinutos(minutos: number | null): string {
  if (minutos === null) return "—";
  if (minutos < 1) return "menos de 1 min";
  if (minutos < 60) return `${Math.round(minutos)} min`;

  const horas = Math.floor(minutos / 60);
  return `${horas} h ${String(Math.round(minutos % 60)).padStart(2, "0")}`;
}
