import Link from "next/link";

import { Page, Pildora, Section } from "@/components/layout/page";
import { Icono } from "@/components/ui/icon";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { ADMIN_SECTIONS } from "@/modules/admin/sections";
import { StatRow, StatTile } from "@/modules/ventas/components/figures";
import { formatJornada, getAdminOverview } from "@/modules/ventas/queries";

export const metadata = { title: "Administración · Xeiva" };

/**
 * Portada del admin.
 *
 * ARRANCA CON LA RESPUESTA, no con un menú. La pregunta que se hace quien abre esto un
 * lunes es "¿cómo nos fue?", así que la venta de la última jornada es lo primero y va a
 * tamaño de titular, sobre el rojo de la marca. Antes la pantalla empezaba con la
 * palabra "Administración" y cuatro enlaces: correcto y sin vida, porque no contestaba
 * nada.
 *
 * Debajo, el resto de la jornada en cifras, y al final a dónde ir. Cada tarjeta de
 * sección dice CUÁNTO hay dentro: un enlace que solo repite su nombre obliga a entrar
 * para saber si hacía falta entrar.
 */
export default async function AdminPage() {
  const overview = await getAdminOverview();

  const counts: Record<string, string> = {
    "/admin/salones":
      overview.rooms === 0
        ? "Sin salones"
        : `${overview.rooms} ${overview.rooms === 1 ? "salón" : "salones"} · ${overview.tables} ${overview.tables === 1 ? "mesa" : "mesas"}`,
    "/admin/menu":
      overview.menuItems === 0
        ? "Carta vacía"
        : `${overview.menuItems} ${overview.menuItems === 1 ? "plato" : "platos"}`,
    "/admin/usuarios":
      overview.waiters === 0
        ? "Sin meseros"
        : `${overview.waiters} ${overview.waiters === 1 ? "mesero" : "meseros"}`,
    "/admin/ventas": overview.lastJornada ? formatMoney(overview.lastJornada.total) : "Sin jornadas",
  };

  const ticket =
    overview.lastJornada && overview.lastJornada.orders > 0
      ? overview.lastJornada.total / overview.lastJornada.orders
      : 0;

  return (
    <Page>
      {/* ── La respuesta, antes que el menú ──────────────────────────────────── */}
      <section
        className="tarjeta relative flex flex-col gap-6 overflow-hidden p-6 sm:p-8"
        style={{
          background:
            "linear-gradient(135deg, var(--marca-600) 0%, var(--marca-700) 58%, var(--marca-900) 100%)",
        }}
      >
        {/* Anillos muy tenues: dan textura al bloque de color sin dibujar nada. */}
        <span
          aria-hidden
          className="pointer-events-none absolute -top-28 -right-20 size-72 rounded-full border-[44px] border-white/8"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-24 right-32 size-48 rounded-full border-[30px] border-white/6"
        />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="rotulo text-white/60">Administración</span>
            <h1 className="text-[1.5rem] text-white sm:text-[1.875rem]">
              {overview.lastJornada ? "Así fue la última jornada" : "Todavía no hay ventas"}
            </h1>
          </div>

          {overview.lastJornada ? (
            <Pildora className="bg-white/15 text-white capitalize">
              {formatJornada(overview.lastJornada.date)}
            </Pildora>
          ) : null}
        </div>

        <div className="relative flex flex-wrap items-end gap-x-10 gap-y-5">
          <div className="flex flex-col gap-1.5">
            <span className="rotulo text-white/60">Venta</span>
            <span className="cifra-titular text-[2.5rem] text-white sm:text-[3.25rem]">
              {formatMoney(overview.lastJornada?.total ?? 0)}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="rotulo text-white/60">Pedidos</span>
            <span className="cifra-titular text-2xl text-white/90">
              {overview.lastJornada?.orders ?? 0}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="rotulo text-white/60">Ticket promedio</span>
            <span className="cifra-titular text-2xl text-white/90">{formatMoney(ticket)}</span>
          </div>

          <Link
            href="/admin/ventas"
            className="font-button ml-auto flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[0.8125rem] font-bold text-[var(--marca-700)] shadow-[var(--sombra-2)] transition-transform hover:scale-[1.03] active:scale-95"
          >
            Ver el reporte
            <Icono nombre="adelante" tamano="0.8em" />
          </Link>
        </div>
      </section>

      {/* ── El local en cifras ───────────────────────────────────────────────── */}
      <StatRow>
        <StatTile label="Salones" value={String(overview.rooms)} hint="en el local" />
        <StatTile label="Mesas" value={String(overview.tables)} hint="activas" />
        <StatTile label="Platos" value={String(overview.menuItems)} hint="en la carta" />
        <StatTile label="Meseros" value={String(overview.waiters)} hint="con cuenta activa" />
      </StatRow>

      {/* ── A dónde ir ───────────────────────────────────────────────────────── */}
      <Section label="Gestión" plano>
        <div className="rejilla-fichas">
          {ADMIN_SECTIONS.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className={cn(
                "tarjeta tarjeta-tocable group flex flex-col gap-4 p-5",
                "outline-none focus-visible:ring-4 focus-visible:ring-[var(--marca-200)]",
                section.tint,
                section.edge,
              )}
            >
              <div className="flex items-start justify-between gap-3">
                {/*
                 * El recuadro del icono se invierte a blanco sobre el tinte: sigue
                 * habiendo un punto de foco y el icono no se pierde en su propio color.
                 */}
                <span
                  aria-hidden
                  className={cn(
                    "bg-card flex size-12 shrink-0 items-center justify-center rounded-[var(--r-md)] shadow-[var(--sombra-1)]",
                    section.ink,
                  )}
                >
                  <Icono nombre={section.icono} tamano="1.5rem" />
                </span>

                <span
                  aria-hidden
                  className="text-foreground/25 group-hover:text-foreground/60 mt-3 transition-transform duration-200 group-hover:translate-x-1"
                >
                  <Icono nombre="adelante" tamano="0.9rem" />
                </span>
              </div>

              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="text-lg leading-tight">{section.label}</h3>
                <p className="text-muted-foreground text-[0.8125rem] leading-snug">
                  {section.description}
                </p>
              </div>

              <Pildora className="bg-card/80 text-foreground">{counts[section.href]}</Pildora>
            </Link>
          ))}
        </div>
      </Section>
    </Page>
  );
}
