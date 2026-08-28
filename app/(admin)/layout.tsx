import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { BarraFlotante } from "@/components/layout/bottom-nav";
import { ADMIN_NAV } from "@/modules/admin/sections";
import { requireRole } from "@/modules/auth/guards";

/**
 * Administración: la misma estructura que Caja y que el mesero.
 *
 * El fondo va sobre `--workspace`, un paso más oscuro que la página: sin esa diferencia
 * las tarjetas blancas no se levantan de nada por más sombra que se les ponga.
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole(["admin"]);

  return (
    <div className="bg-workspace flex min-h-full flex-1 flex-col">
      <AppHeader profile={profile} />
      {children}
      <BarraFlotante items={ADMIN_NAV} />
    </div>
  );
}
