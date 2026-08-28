import type { ItemBarra } from "@/components/layout/bottom-nav";
import type { NombreIcono } from "@/components/ui/icon";

/**
 * Las secciones del panel de admin, en un solo lugar.
 *
 * Lo consumen la portada, el encabezado de cada página y la barra de navegación. Antes
 * cada una repetía su título y su descripción por su cuenta, y por eso no se parecían
 * entre sí: el mismo sitio se llamaba "Meseros" en la portada y "Personal" en su propia
 * página.
 *
 * SOBRE EL COLOR. En mesero y Caja rige que el color solo significa estado, porque leer
 * mal un color ahí cuesta un plato en la mesa equivocada. El admin es otro contexto
 * —nadie lee estados de mesa aquí— y el color hace un trabajo distinto y legítimo:
 * decir en qué sección estás.
 *
 * Los cuatro tonos están verificados para no confundirse con los de estado: el más
 * cercano queda a 48° del verde de "libre", y cada uno da ≥5:1 sobre su propio tinte.
 * Aparecen en TRES sitios y nada más: el recuadro del icono en el encabezado, la
 * tarjeta de esa sección en la portada, y el destino activo de la barra. Si se empieza
 * a pintar botones y contenido con ellos, vuelve la colcha de retazos.
 */
export type AdminSection = {
  href: string;
  /** Título de la sección: el mismo en la portada y en su propia página. */
  label: string;
  /**
   * Nombre corto para la barra de navegación.
   *
   * "Salones y mesas" es el título correcto de la página pero no cabe en una píldora
   * junto a otros cuatro destinos en un celular.
   */
  navLabel: string;
  /** Una línea, no un párrafo. Las reglas largas van en `AdminNote`, no aquí. */
  description: string;
  icono: NombreIcono;
  /** Fondo del recuadro del icono y de la tarjeta de sección. */
  tint: string;
  /** Color del icono sobre ese tinte. */
  ink: string;
  /** Borde, un paso más presente que el tinte. */
  edge: string;
};

export const ADMIN_SECTIONS: AdminSection[] = [
  {
    href: "/admin/salones",
    label: "Salones y mesas",
    navLabel: "Salones",
    description: "Los salones del local y las mesas de cada uno.",
    icono: "salones",
    tint: "bg-[oklch(0.962_0.028_195)]",
    ink: "text-[oklch(0.480_0.130_195)]",
    edge: "border-[oklch(0.885_0.045_195)]",
  },
  {
    href: "/admin/menu",
    label: "Carta",
    navLabel: "Carta",
    description: "Platos, precios y las variantes de cada plato.",
    icono: "carta",
    tint: "bg-[oklch(0.962_0.028_320)]",
    ink: "text-[oklch(0.480_0.130_320)]",
    edge: "border-[oklch(0.885_0.045_320)]",
  },
  {
    href: "/admin/usuarios",
    label: "Personal",
    navLabel: "Personal",
    description: "Cuentas de meseros y caja.",
    icono: "personal",
    tint: "bg-[oklch(0.962_0.028_285)]",
    ink: "text-[oklch(0.480_0.130_285)]",
    edge: "border-[oklch(0.885_0.045_285)]",
  },
  {
    href: "/admin/ventas",
    label: "Ventas",
    navLabel: "Ventas",
    description: "Ventas por jornada, salón y plato.",
    icono: "ventas",
    tint: "bg-[oklch(0.962_0.028_250)]",
    ink: "text-[oklch(0.480_0.130_250)]",
    edge: "border-[oklch(0.885_0.045_250)]",
  },
];

/** Los destinos del admin en la barra flotante: la portada más las cuatro secciones. */
export const ADMIN_NAV: ItemBarra[] = [
  { clave: "/admin", label: "Inicio", icono: "inicio", href: "/admin" },
  ...ADMIN_SECTIONS.map((s) => ({
    clave: s.href,
    label: s.navLabel,
    icono: s.icono,
    href: s.href,
  })),
];

export function adminSection(href: string): AdminSection | undefined {
  return ADMIN_SECTIONS.find((section) => section.href === href);
}
