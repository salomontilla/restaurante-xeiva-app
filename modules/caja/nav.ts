import type { ItemBarra } from "@/components/layout/bottom-nav";

/**
 * Los dos destinos de Caja.
 *
 * Dos y no más: Caja abre la app para ver el mapa de mesas y cerrarla al final del
 * turno con el arqueo. Todo lo demás —cobrar, imprimir, dividir una cuenta— se hace
 * DENTRO de una mesa, no es un sitio al que se navega.
 */
export const CAJA_NAV: ItemBarra[] = [
  { clave: "/caja", label: "Mesas", icono: "mesas", href: "/caja" },
  { clave: "/caja/arqueo", label: "Arqueo", icono: "arqueo", href: "/caja/arqueo" },
];
