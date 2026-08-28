/*
 * Genera `components/ui/icon.tsx` con SOLO los iconos que usa la aplicación.
 *
 * POR QUÉ ASÍ Y NO CON UNA LIBRERÍA EN TIEMPO DE EJECUCIÓN:
 *
 * El paquete `@iconify-json/material-symbols` trae 16.302 iconos y vive en
 * `devDependencies`: nunca llega al navegador. Este script extrae de ahí los trazos de
 * la treintena que de verdad se usa y los escribe como texto en un archivo del
 * proyecto. Resultado: unos pocos KB, cero peticiones de red, y funciona sin señal —
 * que es la condición que manda en la vista del mesero.
 *
 * Se eligió la variante ROUNDED de Material Symbols porque es el sistema de iconos de
 * Google: geometría de esquinas redondeadas, trazo parejo y un lenguaje reconocible.
 * No son los iconos de contorno fino que salen por defecto en cualquier interfaz
 * generada; tienen peso y carácter propios, que es justo lo que se pidió.
 *
 * Uso:  pnpm gen:icons
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const set = require("@iconify-json/material-symbols/icons.json");

/*
 * El catálogo. La clave es el nombre con el que se pide el icono en la app; el valor es
 * el nombre en Material Symbols. Se mantienen en español porque el resto del código lo
 * está, y agrupados por lo que significan y no por orden alfabético.
 */
const CATALOGO = {
  // ── Navegación principal ────────────────────────────────────────────────────
  mesas: "table-restaurant-rounded",
  carta: "menu-book-rounded",
  caja: "point-of-sale-rounded",
  cobrar: "payments-rounded",
  ventas: "monitoring-rounded",
  personal: "groups-rounded",
  inicio: "space-dashboard-rounded",
  arqueo: "savings-rounded",
  salones: "grid-view-rounded",
  pedido: "receipt-long-rounded",

  // ── Acciones ────────────────────────────────────────────────────────────────
  mas: "add-rounded",
  menos: "remove-rounded",
  cerrar: "close-rounded",
  listo: "check-rounded",
  atras: "arrow-back-ios-new-rounded",
  adelante: "arrow-forward-ios-rounded",
  abajo: "keyboard-arrow-down-rounded",
  arriba: "keyboard-arrow-up-rounded",
  imprimir: "print-rounded",
  editar: "edit-rounded",
  actualizar: "refresh-rounded",
  buscar: "search-rounded",
  salir: "logout-rounded",
  nota: "sticky-note-2-rounded",
  dividir: "call-split-rounded",
  enviar: "send-rounded",
  eliminar: "delete-rounded",
  mas_opciones: "more-vert",

  calendario: "calendar-month-rounded",
  hoy: "today-rounded",
  rango_fechas: "date-range-rounded",

  // ── Categorías de la carta ──────────────────────────────────────────────────
  //
  // Se eligen por el NOMBRE de la categoría (ver `modules/menu/categoria-estilo.ts`).
  // Las categorías las crea el admin a mano, así que no hay una lista cerrada: el
  // icono se deduce de la palabra y hay uno de respaldo para lo que no encaje.
  cat_entrada: "soup-kitchen-rounded",
  cat_fuerte: "dinner-dining-rounded",
  cat_bebida: "local-bar-rounded",
  cat_cafe: "local-cafe-rounded",
  cat_postre: "icecream-rounded",
  cat_picar: "tapas-rounded",
  cat_asado: "kebab-dining-rounded",
  cat_mar: "set-meal-rounded",
  cat_otro: "lunch-dining-rounded",

  // ── Estado ──────────────────────────────────────────────────────────────────
  sin_senal: "cloud-off-rounded",
  sincronizado: "cloud-done-rounded",
  aviso: "warning-rounded",
  reloj: "schedule-rounded",
  candado: "lock",
  sonido: "volume-up-rounded",
  cocina: "skillet-rounded",
  plato: "local-dining-rounded",
  persona: "person-rounded",
  restaurante: "restaurant-rounded",
};

const faltantes = [];
const entradas = [];

for (const [alias, nombre] of Object.entries(CATALOGO)) {
  const icono = set.icons[nombre];
  if (!icono) {
    faltantes.push(`${alias} -> ${nombre}`);
    continue;
  }
  // Material Symbols viene en rejilla de 24; algunos iconos traen su propia caja.
  const w = icono.width ?? set.width ?? 24;
  const h = icono.height ?? set.height ?? 24;
  entradas.push({ alias, nombre, body: icono.body, viewBox: `0 0 ${w} ${h}` });
}

if (faltantes.length > 0) {
  console.error("No existen en el set:\n  " + faltantes.join("\n  "));
  process.exit(1);
}

const cuerpo = entradas
  .map(
    (e) =>
      `  /** \`${e.nombre}\` */\n  ${e.alias}: {\n    viewBox: ${JSON.stringify(e.viewBox)},\n    d: ${JSON.stringify(e.body)},\n  },`,
  )
  .join("\n");

const salida = `/*
 * ARCHIVO GENERADO — no editar a mano.
 *
 * Lo produce \`pnpm gen:icons\` (scripts/gen-icons.mjs) a partir de Material Symbols
 * Rounded. Para agregar un icono: se añade al CATALOGO de ese script y se vuelve a
 * correr. Editar aquí se pierde en la siguiente generación.
 *
 * Iconos incluidos: ${entradas.length}.
 */
import { cn } from "@/lib/utils";

export const ICONOS = {
${cuerpo}
} as const;

export type NombreIcono = keyof typeof ICONOS;

/**
 * Un icono.
 *
 * Hereda el color del texto (\`currentColor\`) y su tamaño se da en \`em\`, así que
 * escala con la tipografía del elemento que lo contiene en vez de quedar clavado a una
 * medida en píxeles. Un icono dentro de un botón grande crece con él.
 *
 * SIEMPRE es decorativo por defecto (\`aria-hidden\`): en esta interfaz ningún icono va
 * solo, siempre acompaña una palabra. Si alguno tuviera que ir suelto —un botón de
 * icono— hay que pasarle \`titulo\`, que lo convierte en imagen con nombre accesible.
 */
export function Icono({
  nombre,
  titulo,
  className,
  tamano = "1.25em",
}: {
  nombre: NombreIcono;
  /** Solo cuando el icono va SIN palabra al lado. Le da nombre accesible. */
  titulo?: string;
  className?: string;
  /** En \`em\` para que escale con el texto. En px solo si de verdad hace falta. */
  tamano?: string;
}) {
  const icono = ICONOS[nombre];

  return (
    <svg
      viewBox={icono.viewBox}
      width={tamano}
      height={tamano}
      fill="currentColor"
      className={cn("inline-block shrink-0 align-[-0.15em]", className)}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      dangerouslySetInnerHTML={{ __html: icono.d }}
    />
  );
}
`;

const destino = path.join(process.cwd(), "components/ui/icon.tsx");
fs.writeFileSync(destino, salida);
console.log(`OK · ${entradas.length} iconos escritos en components/ui/icon.tsx`);
