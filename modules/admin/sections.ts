import { BookOpen, LayoutGrid, TrendingUp, Users, type LucideIcon } from "lucide-react";

/**
 * Las secciones del panel de admin, en un solo lugar.
 *
 * Lo consumen la portada, el encabezado de cada página y la navegación. Antes cada una
 * repetía su título, su descripción y su ícono por su cuenta, y por eso no se parecían
 * entre sí: el mismo sitio se llamaba "Meseros" en la portada y "Personal" en su propia
 * página.
 *
 * SOBRE EL COLOR. En mesero y Caja rige que el color solo significa estado. El admin es
 * otro contexto y aquí el color hace un trabajo distinto y legítimo: decir en qué
 * sección estás. Nadie lee estados de mesa en el admin, así que no hay ambigüedad que
 * crear.
 *
 * Los cuatro tonos están verificados para no confundirse con los de estado —el más
 * cercano queda a 48° del verde de "libre"— y cada uno da ≥5:1 sobre su propio tinte.
 * El acento aparece en DOS sitios y nada más: el recuadro del ícono y la sección activa
 * de la navegación. Si se empieza a pintar tarjetas y botones con él, vuelve la colcha
 * de retazos que quitamos del panel de Caja.
 */
export type AdminSection = {
  href: string;
  /** Título único: el mismo en la portada, en la página y en la navegación. */
  label: string;
  /** Una línea, no un párrafo. Las reglas largas van en `AdminNote`, no aquí. */
  description: string;
  icon: LucideIcon;
  /** Fondo del recuadro del ícono. */
  tint: string;
  /** Color del ícono y del subrayado activo en la navegación. */
  ink: string;
  /** Borde de la banda del encabezado, un paso más presente que el tinte. */
  edge: string;
};

export const ADMIN_SECTIONS: AdminSection[] = [
  {
    href: "/admin/salones",
    label: "Salones y mesas",
    description: "Los salones del local y las mesas de cada uno.",
    icon: LayoutGrid,
    tint: "bg-[oklch(0.955_0.030_195)]",
    ink: "text-[oklch(0.480_0.130_195)]",
    edge: "border-[oklch(0.885_0.045_195)]",
  },
  {
    href: "/admin/menu",
    label: "Carta",
    description: "Platos, precios y las variantes de cada plato.",
    icon: BookOpen,
    tint: "bg-[oklch(0.955_0.030_320)]",
    ink: "text-[oklch(0.480_0.130_320)]",
    edge: "border-[oklch(0.885_0.045_320)]",
  },
  {
    href: "/admin/usuarios",
    label: "Personal",
    description: "Cuentas de meseros y caja.",
    icon: Users,
    tint: "bg-[oklch(0.955_0.030_285)]",
    ink: "text-[oklch(0.480_0.130_285)]",
    edge: "border-[oklch(0.885_0.045_285)]",
  },
  {
    href: "/admin/ventas",
    label: "Ventas",
    description: "Ventas por jornada, salón y plato.",
    icon: TrendingUp,
    tint: "bg-[oklch(0.955_0.030_250)]",
    ink: "text-[oklch(0.480_0.130_250)]",
    edge: "border-[oklch(0.885_0.045_250)]",
  },
];

export function adminSection(href: string): AdminSection | undefined {
  return ADMIN_SECTIONS.find((section) => section.href === href);
}
