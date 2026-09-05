/**
 * Utilidades para unificar pedidos idénticos (ej. 2 Churrascos -> x2).
 *
 * Regla de negocio:
 *   - Solo se unifican platos limpios SIN notas/observaciones (note == null o vacío).
 *   - Platos con CUALQUIER observación se mantienen siempre en líneas individuales separadas.
 */

export type BaseItem = {
  id?: string;
  qty: number;
  item_name: string;
  variant_name?: string | null;
  note?: string | null;
  line_total?: number | null;
  unit_price?: number | null;
};

function hasNote(note: string | null | undefined): boolean {
  return typeof note === "string" && note.trim().length > 0;
}

/**
 * Unifica una lista genérica de ítems.
 * Platos sin nota que comparten el mismo plato y variante se agrupan sumando su `qty`
 * (y `line_total` si está presente). Platos con nota se devuelven en líneas separadas.
 */
export function unifyItems<T extends BaseItem>(items: T[]): T[] {
  const result: T[] = [];
  // Mapa de clave -> índice en `result` para ítems sin nota
  const cleanGroupIndex = new Map<string, number>();

  for (const item of items) {
    if (hasNote(item.note)) {
      // Platos con observación: siempre en su propia línea individual
      result.push({ ...item });
      continue;
    }

    // Plato sin observación: buscar si ya existe en el grupo limpio
    const key = [
      item.item_name.trim().toLowerCase(),
      (item.variant_name ?? "").trim().toLowerCase(),
      item.unit_price != null ? String(item.unit_price) : "",
    ].join("::");

    const existingIdx = cleanGroupIndex.get(key);
    if (existingIdx !== undefined) {
      const existing = result[existingIdx];
      const nextQty = existing.qty + item.qty;
      const nextLineTotal =
        existing.line_total != null && item.line_total != null
          ? Number(existing.line_total) + Number(item.line_total)
          : existing.line_total;

      result[existingIdx] = {
        ...existing,
        qty: nextQty,
        ...(existing.line_total !== undefined ? { line_total: nextLineTotal } : {}),
      };
    } else {
      cleanGroupIndex.set(key, result.length);
      result.push({ ...item, note: null });
    }
  }

  return result;
}
