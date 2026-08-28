import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { formatMoney } from "@/lib/money";
import { BLOQUE_INTERACTIVO } from "@/lib/interactive";
import { cn } from "@/lib/utils";
import { ADMIN_SECTIONS } from "@/modules/admin/sections";
import { StatRow, StatTile } from "@/modules/ventas/components/figures";
import { formatJornada, getAdminOverview } from "@/modules/ventas/queries";

export const metadata = { title: "Administración · Xeiva" };

/**
 * Portada del admin.
 *
 * Dos bloques y nada más: cómo fue la última jornada, y a dónde ir. Las secciones salen
 * de `ADMIN_SECTIONS`, el mismo registro que usan el encabezado de cada página y la
 * navegación — antes cada sitio repetía su título y por eso el mismo lugar se llamaba
 * "Meseros" en la portada y "Personal" en su propia página.
 *
 * Cada tarjeta dice CUÁNTO hay dentro. Un enlace que solo repite su nombre obliga a
 * entrar para saber si hacía falta entrar.
 */
export default async function AdminPage() {
  const overview = await getAdminOverview();

  const counts: Record<string, string> = {
    "/admin/salones":
      overview.rooms === 0
        ? "Sin salones todavía"
        : `${overview.rooms} ${overview.rooms === 1 ? "salón" : "salones"} · ${overview.tables} ${overview.tables === 1 ? "mesa" : "mesas"}`,
    "/admin/menu":
      overview.menuItems === 0
        ? "La carta está vacía"
        : `${overview.menuItems} ${overview.menuItems === 1 ? "plato" : "platos"}`,
    "/admin/usuarios":
      overview.waiters === 0
        ? "Sin meseros activos"
        : `${overview.waiters} ${overview.waiters === 1 ? "mesero activo" : "meseros activos"}`,
    "/admin/ventas": overview.lastJornada
      ? `Última: ${formatMoney(overview.lastJornada.total)}`
      : "Sin jornadas cerradas",
  };

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Administración</h1>
        <p className="text-muted-foreground text-sm">
          {overview.lastJornada
            ? `Última jornada: ${formatJornada(overview.lastJornada.date)}`
            : "Todavía no hay jornadas con ventas cerradas."}
        </p>
      </div>

      {/* La última jornada arriba: es la pregunta que se hace al abrir la app un lunes. */}
      {overview.lastJornada ? (
        <section className="flex flex-col gap-3">
          <SectionLabel>La última jornada</SectionLabel>
          <StatRow>
            <StatTile
              label="Venta"
              value={formatMoney(overview.lastJornada.total)}
              hint={formatJornada(overview.lastJornada.date)}
              emphasis
            />
            <StatTile label="Pedidos" value={String(overview.lastJornada.orders)} />
            <StatTile
              label="Ticket promedio"
              value={formatMoney(
                overview.lastJornada.orders > 0
                  ? overview.lastJornada.total / overview.lastJornada.orders
                  : 0,
              )}
            />
          </StatRow>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <SectionLabel>Gestión</SectionLabel>

        <div className="grid gap-3 sm:grid-cols-2">
          {ADMIN_SECTIONS.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className={cn(
                BLOQUE_INTERACTIVO,
                "group flex items-start gap-4 rounded-xl border p-5 hover:shadow-[0_1px_12px_-4px_oklch(0.2_0.02_50_/_0.25)]",
                section.tint,
                section.edge,
              )}
            >
              {/*
               * La tarjeta ENTERA lleva el tinte de su sección, no un cuadrito de 44px.
               * Con el acento confinado al ícono, el color estaba técnicamente presente
               * y visualmente ausente en una pantalla de 1440px.
               *
               * El recuadro del ícono se invierte a blanco sobre el tinte: así sigue
               * habiendo un punto de foco y el ícono no se pierde en su propio color.
               */}
              <span
                aria-hidden
                className="bg-card flex size-11 shrink-0 items-center justify-center rounded-xl"
              >
                <section.icon className={cn("size-5", section.ink)} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="font-heading font-semibold">{section.label}</span>
                  <ArrowRight className="text-muted-foreground size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="text-muted-foreground mt-0.5 block text-sm">
                  {section.description}
                </span>
                <span className="mt-2 block text-sm font-medium">{counts[section.href]}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

/** Rótulo de bloque: separa sin dibujar una caja. */
function SectionLabel({ children }: { children: string }) {
  return (
    <h2 className="text-muted-foreground text-[0.7rem] font-semibold tracking-[0.1em] uppercase">
      {children}
    </h2>
  );
}
