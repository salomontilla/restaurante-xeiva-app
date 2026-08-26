import type { ReactNode } from "react";

import { requireRole } from "@/modules/auth/guards";

/**
 * Vista de mesero.
 *
 * A diferencia de Caja y Admin, aquí NO se pinta el encabezado común: la app del mesero
 * trae el suyo, con el indicador de sincronización siempre visible.
 *
 * El guard corre en el servidor una sola vez, al entrar. De aquí para adentro la
 * navegación es de cliente para que sobreviva a perder la señal (ver mesero-app.tsx).
 *
 * SOLO meseros. Antes entraban también Caja y Admin —Caja para cubrir una mesa en hora
 * pico, Admin para probar el flujo— pero por decisión del dueño cada rol entra solo a lo
 * suyo. Si Caja necesita tomar una mesa, lo hace desde el detalle de la mesa en /caja.
 */
export default async function MeseroLayout({ children }: { children: ReactNode }) {
  await requireRole(["mesero"]);

  // `toque-comodo`: sube todo control a 44px de alto (ver globals.css). Solo aquí —
  // Caja y Admin usan mouse en una estación fija y no necesitan el tamaño extra.
  return <div className="toque-comodo flex flex-1 flex-col">{children}</div>;
}
