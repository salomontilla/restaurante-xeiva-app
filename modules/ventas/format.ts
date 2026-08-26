/** Formato compacto para ejes y etiquetas, donde no cabe la cifra completa. */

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
