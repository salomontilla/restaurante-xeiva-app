/**
 * Atajos de observación por línea, en un solo sitio.
 *
 * Los usan el diálogo de nota de una línea ya escrita (`NoteDialog`) y el panel de
 * agregar platos (`MenuPickerView`). Estaban duplicados y se iban a separar: alguien
 * agrega "sin queso" en uno y el otro se queda viejo.
 *
 * NO son un catálogo administrable a propósito: solo rellenan el campo, que sigue siendo
 * editable. Un catálogo cerrado garantizaría que algún día el mesero no pueda escribir
 * "sin cebolla pero con doble tomate" — y entonces lo gritaría a la cocina, que es justo
 * lo que el sistema debía evitar. Aquí el texto libre es correcto porque la nota no toca
 * el precio; esa era la razón de prohibirlo en las variantes.
 *
 * Se afinan preguntándole al cocinero cuáles son las de verdad y editando este arreglo.
 */
export const NOTE_PRESETS = [
  "Sin queso",
  "Sin cebolla",
  "Sin cilantro",
  "Sin picante",
  "Sin sal",
  "Cambiar papa por patacón",
  "Cambiar arroz por ensalada",
  "Término medio",
  "Bien asado",
  "Para llevar",
  "Aparte",
] as const;

/**
 * Mismo tope que el CHECK de `order_items.note` en la base.
 *
 * Ojo al cambiarlo: la comanda sale en 80mm (~48 caracteres por línea), así que 120
 * caracteres ya son tres renglones de papel debajo del plato.
 */
export const NOTE_MAX = 120;

/** Deja la nota como se guarda: sin espacios sobrantes, y vacío = sin nota. */
export function cleanNote(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed.slice(0, NOTE_MAX);
}

/**
 * Agrega un atajo a lo que ya está escrito.
 *
 * Acumula en vez de reemplazar —"sin queso" y "para llevar" es un caso normal— y no
 * repite: tocar dos veces el mismo atajo no deja "sin queso, sin queso" en la comanda.
 */
export function addPreset(current: string, preset: string): string {
  const trimmed = current.trim();
  if (trimmed === "") return preset;
  if (trimmed.toLowerCase().includes(preset.toLowerCase())) return trimmed;
  return `${trimmed}, ${preset}`.slice(0, NOTE_MAX);
}
