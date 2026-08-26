"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import { ADMIN_SECTIONS } from "../sections";

/**
 * Navegación del admin.
 *
 * Dos problemas que resuelve:
 *
 * 1. NO MARCABA DÓNDE ESTABAS. Los cinco enlaces se veían idénticos y había que leer el
 *    título de la página para saberlo. Ahora el activo va en el color de su sección, en
 *    negrita y subrayado — el subrayado y `aria-current` son el canal que no depende del
 *    color.
 *
 * 2. SE PERDÍA "VENTAS" AL ANGOSTAR. La versión anterior era una fila con
 *    `overflow-x-auto` metida entre el wordmark y el nombre del usuario: al encoger, el
 *    flex la comprimía y las últimas secciones quedaban fuera de vista, sin ninguna
 *    señal de que había más. Un scroll horizontal que no se ve es un menú roto.
 *
 *    Debajo de `md` la barra se cambia por UN botón desplegable que muestra la sección
 *    actual y lista todas. Ocupa un ancho fijo, así que nada puede quedar fuera.
 *
 * Es cliente porque necesita `usePathname`; el resto del encabezado sigue siendo Server
 * Component gracias al `navSlot` de `AppHeader`.
 */
export function AdminNav() {
  const pathname = usePathname();

  const active = ADMIN_SECTIONS.find((section) => pathname.startsWith(section.href));
  const isHome = pathname === "/admin";
  const currentLabel = isHome ? "Inicio" : (active?.label ?? "Administración");

  return (
    <>
      {/* Pantalla angosta: un desplegable de ancho fijo. */}
      <div className="md:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              "hover:bg-accent flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-semibold",
              active?.ink,
            )}
          >
            {currentLabel}
            <ChevronDown className="text-muted-foreground size-3.5" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="start">
            <DropdownMenuItem render={<Link href="/admin" />}>Inicio</DropdownMenuItem>
            {ADMIN_SECTIONS.map((section) => (
              <DropdownMenuItem key={section.href} render={<Link href={section.href} />}>
                <section.icon className={cn("size-4", section.ink)} />
                {section.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Pantalla ancha: la fila completa. `min-w-0` deja que se encoja antes de
          empujar al nombre del usuario fuera del encabezado. */}
      <nav className="hidden min-w-0 items-center gap-0.5 md:flex">
        <NavLink href="/admin" label="Inicio" active={isHome} />
        {ADMIN_SECTIONS.map((section) => (
          <NavLink
            key={section.href}
            href={section.href}
            label={section.label}
            active={pathname.startsWith(section.href)}
            activeInk={section.ink}
          />
        ))}
      </nav>
    </>
  );
}

function NavLink({
  href,
  label,
  active,
  activeInk,
}: {
  href: string;
  label: string;
  active: boolean;
  activeInk?: string;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap transition-colors",
        active
          ? cn("font-semibold", activeInk)
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
      {active ? (
        <span
          aria-hidden
          className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-current"
        />
      ) : null}
    </Link>
  );
}

