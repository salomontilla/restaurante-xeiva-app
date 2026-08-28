import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { BarraFlotante } from "@/components/layout/bottom-nav";
import { requireRole } from "@/modules/auth/guards";
import { CAJA_NAV } from "@/modules/caja/nav";

/**
 * Caja: franja de marca arriba, contenido en medio, barra flotante abajo.
 *
 * El `<main>` lo pinta cada página con `<Page>`, que es la única definición de ancho y
 * margen de la app.
 */
export default async function CajaLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole(["caja"]);

  return (
    <>
      <AppHeader profile={profile} />
      {children}
      <BarraFlotante items={CAJA_NAV} />
    </>
  );
}
