import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { AdminNav } from "@/modules/admin/components/admin-nav";
import { requireRole } from "@/modules/auth/guards";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole(["admin"]);

  return (
    <>
      <AppHeader profile={profile} navSlot={<AdminNav />} />
      {/* `bg-workspace`: la superficie de trabajo va un paso más oscura que las tarjetas,
          que es lo que las hace verse levantadas sin dibujarles una sombra. */}
      <main className="bg-workspace flex-1">
        <div className="mx-auto w-full max-w-6xl p-4 pb-16 sm:p-6 sm:pb-20">{children}</div>
      </main>
    </>
  );
}
