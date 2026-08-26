import { ArrowRight, BookOpen, LayoutGrid, TrendingUp, Users } from "lucide-react";
import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { StatTile } from "@/modules/ventas/components/charts";
import { formatJornada, getAdminOverview } from "@/modules/ventas/queries";

export const metadata = { title: "Administración · Xeiva" };

/**
 * Portada del admin.
 *
 * Era una rejilla de cuatro tarjetas con título y descripción: cuatro enlaces sin una
 * sola cifra. Ahora cada sección muestra CUÁNTO hay dentro, que es lo que el dueño mira
 * antes de decidir si necesita entrar — "12 mesas", "34 platos", "5 meseros".
 *
 * Arriba va la última jornada, que es la pregunta que se hace al abrir la app un lunes.
 */
export default async function AdminPage() {
  const overview = await getAdminOverview();

  const sections = [
    {
      href: "/admin/salones",
      icon: LayoutGrid,
      title: "Salones y mesas",
      description: "Crear salones y las mesas de cada uno.",
      stat:
        overview.rooms === 0
          ? "Sin salones todavía"
          : `${overview.rooms} ${overview.rooms === 1 ? "salón" : "salones"} · ${overview.tables} ${overview.tables === 1 ? "mesa" : "mesas"}`,
    },
    {
      href: "/admin/menu",
      icon: BookOpen,
      title: "Carta",
      description: "Platos con precio fijo y el catálogo de variantes de cada uno.",
      stat:
        overview.menuItems === 0
          ? "La carta está vacía"
          : `${overview.menuItems} ${overview.menuItems === 1 ? "plato" : "platos"}`,
    },
    {
      href: "/admin/usuarios",
      icon: Users,
      title: "Meseros",
      description: "Crear y desactivar las cuentas de los meseros.",
      stat:
        overview.waiters === 0
          ? "Sin meseros activos"
          : `${overview.waiters} ${overview.waiters === 1 ? "mesero activo" : "meseros activos"}`,
    },
    {
      href: "/admin/ventas",
      icon: TrendingUp,
      title: "Ventas",
      description: "Ventas por jornada, por salón y por plato.",
      stat: overview.lastJornada
        ? `Última: ${formatMoney(overview.lastJornada.total)}`
        : "Sin jornadas cerradas",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Administración</h1>
        <p className="text-muted-foreground text-sm">
          {overview.lastJornada
            ? `Última jornada: ${formatJornada(overview.lastJornada.date)}`
            : "Todavía no hay jornadas con ventas cerradas."}
        </p>
      </div>

      {/* La última jornada arriba: es la pregunta que se hace al abrir la app un lunes. */}
      {overview.lastJornada ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <StatTile
            label="Venta de la última jornada"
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
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <h2 className="text-muted-foreground text-[0.7rem] font-semibold tracking-[0.1em] uppercase">
          Configuración
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          {sections.map((section) => (
            <Link key={section.href} href={section.href} className="group">
              <Card className="hover:border-foreground/25 h-full transition-colors">
                <CardContent className="flex items-start gap-4 py-5">
                  <span
                    aria-hidden
                    className={cn(
                      "bg-muted text-foreground flex size-10 shrink-0 items-center justify-center rounded-lg",
                      "group-hover:bg-foreground group-hover:text-background transition-colors",
                    )}
                  >
                    <section.icon className="size-5" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="font-heading font-semibold">{section.title}</span>
                      <ArrowRight className="text-muted-foreground size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <span className="text-muted-foreground mt-0.5 block text-sm">
                      {section.description}
                    </span>
                    {/* La cifra en tinta normal: es el dato, no el pie de foto. */}
                    <span className="mt-2 block text-sm font-medium tabular-nums">
                      {section.stat}
                    </span>
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
