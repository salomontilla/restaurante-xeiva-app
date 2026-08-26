import type { ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { AdminNav } from "@/modules/admin/components/admin-nav";
import { requireRole } from "@/modules/auth/guards";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole(["admin"]);

  return (
    <>
      <AppHeader profile={profile} navSlot={<AdminNav />} />
      <main className="mx-auto w-full max-w-6xl flex-1 p-4 pb-16 sm:p-6 sm:pb-20">{children}</main>
    </>
  );
}
