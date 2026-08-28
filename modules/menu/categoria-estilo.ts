import type { NombreIcono } from "@/components/ui/icon";

/**
 * El color y el icono de cada categoría de la carta.
 *
 * DOS COSAS QUE SE DECIDEN POR SEPARADO, y esa separación es el corazón del módulo:
 *
 *   · EL ICONO sale del NOMBRE. "Bebidas frías" y "Bebidas calientes" llevan las dos una
 *     copa, porque las dos son bebidas y eso es lo que el icono tiene que decir.
 *
 *   · EL COLOR se REPARTE. Si saliera también del nombre, esas dos categorías quedarían
 *     del mismo azul y la carta volvería a ser un bloque indistinguible — que es
 *     justamente lo que el color venía a resolver. Cada categoría toma su tono preferido
 *     si está libre y, si no, el siguiente que lo esté.
 *
 * Por eso el color NO se puede pedir categoría por categoría: hay que resolver la lista
 * ENTERA de una vez para saber qué tonos están ocupados. Ver `asignarEstilos`.
 *
 * SOBRE LA PALETA. Estos ocho tonos recorren la rueda con 35-45° entre vecinos, que es
 * lo mínimo para distinguirlos a esta claridad. Incluyen verdes y ámbares, que en el
 * mesero y en Caja están reservados al estado de una mesa — aquí no hay ninguna mesa en
 * pantalla, así que no existe la ambigüedad que esa regla evita.
 *
 * ⚠ CADA CLASE VA COMO LITERAL COMPLETO, nunca construida con interpolación: el escáner
 * de Tailwind extrae candidatos del TEXTO del fuente, y una clase pegada a `${` no queda
 * como palabra suelta, así que la utilidad no se genera. Sin error y sin aviso: la
 * categoría sale sin color. Lo verifica `pnpm check:tailwind`.
 */
export type EstiloCategoria = {
  icono: NombreIcono;
  /** Fondo del panel de la categoría. */
  tinte: string;
  /** Color del icono y del nombre sobre ese tinte. */
  ink: string;
  /** Borde, un paso más presente que el tinte. */
  edge: string;
};

type Paleta = Pick<EstiloCategoria, "tinte" | "ink" | "edge">;

/** Ocho tonos repartidos por la rueda. El orden es el de asignación por defecto. */
const PALETA: Paleta[] = [
  {
    // 0 · naranja
    tinte: "bg-[oklch(0.955_0.045_45)]",
    ink: "text-[oklch(0.440_0.130_45)]",
    edge: "border-[oklch(0.870_0.070_45)]",
  },
  {
    // 1 · lima
    tinte: "bg-[oklch(0.955_0.045_105)]",
    ink: "text-[oklch(0.440_0.130_105)]",
    edge: "border-[oklch(0.870_0.070_105)]",
  },
  {
    // 2 · verde
    tinte: "bg-[oklch(0.955_0.045_150)]",
    ink: "text-[oklch(0.440_0.130_150)]",
    edge: "border-[oklch(0.870_0.070_150)]",
  },
  {
    // 3 · turquesa
    tinte: "bg-[oklch(0.955_0.045_190)]",
    ink: "text-[oklch(0.440_0.130_190)]",
    edge: "border-[oklch(0.870_0.070_190)]",
  },
  {
    // 4 · azul
    tinte: "bg-[oklch(0.955_0.045_235)]",
    ink: "text-[oklch(0.440_0.130_235)]",
    edge: "border-[oklch(0.870_0.070_235)]",
  },
  {
    // 5 · índigo
    tinte: "bg-[oklch(0.955_0.045_275)]",
    ink: "text-[oklch(0.440_0.130_275)]",
    edge: "border-[oklch(0.870_0.070_275)]",
  },
  {
    // 6 · violeta
    tinte: "bg-[oklch(0.955_0.045_310)]",
    ink: "text-[oklch(0.440_0.130_310)]",
    edge: "border-[oklch(0.870_0.070_310)]",
  },
  {
    // 7 · rosa
    tinte: "bg-[oklch(0.955_0.045_345)]",
    ink: "text-[oklch(0.440_0.130_345)]",
    edge: "border-[oklch(0.870_0.070_345)]",
  },
];

/**
 * Las reglas del ICONO, en orden de prioridad.
 *
 * Gana la primera que coincida, así que lo más específico va primero: "café" antes que
 * "bebida" —un tinto es una bebida, pero merece su propio icono— y "sopa" antes que
 * "plato".
 *
 * `preferido` es el tono que la categoría PIDE. Si ya lo tomó otra, se le da el
 * siguiente libre: es una preferencia, no una reserva.
 */
const REGLAS: { palabras: string[]; icono: NombreIcono; preferido: number }[] = [
  {
    palabras: ["cafe", "tinto", "aromatica", "chocolate", "capuchino", "expreso"],
    icono: "cat_cafe",
    preferido: 0,
  },
  {
    palabras: [
      "bebida",
      "jugo",
      "gaseosa",
      "refresco",
      "limonada",
      "cerveza",
      "licor",
      "trago",
      "malteada",
      "batido",
      "agua",
      "michelada",
    ],
    icono: "cat_bebida",
    preferido: 4,
  },
  {
    palabras: ["entrada", "sopa", "caldo", "crema", "consome", "aperitivo", "sancocho"],
    icono: "cat_entrada",
    preferido: 3,
  },
  {
    palabras: ["postre", "dulce", "helado", "torta", "flan", "arequipe", "brownie"],
    icono: "cat_postre",
    preferido: 7,
  },
  {
    palabras: ["picada", "picar", "pasaboca", "tapa", "porcion", "adicion", "acompanamiento"],
    icono: "cat_picar",
    preferido: 6,
  },
  {
    palabras: ["asado", "parrilla", "carne", "churrasco", "costilla", "chuleta", "punta"],
    icono: "cat_asado",
    preferido: 1,
  },
  {
    palabras: ["mar", "pescado", "marisco", "mojarra", "camaron", "trucha", "cazuela"],
    icono: "cat_mar",
    preferido: 2,
  },
  {
    palabras: ["fuerte", "principal", "plato", "almuerzo", "bandeja", "cena", "corrientazo"],
    icono: "cat_fuerte",
    preferido: 5,
  },
];

/** Minúsculas y sin acentos: "Café", "CAFE" y "cafe" caen en la misma regla. */
function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * El icono que le corresponde a una categoría por su nombre.
 *
 * Se exporta suelto porque la vista del MESERO usa el icono pero no el color: allí el
 * color significa el estado de una mesa, y un chip verde de "Entradas" se leería como
 * "libre".
 */
export function iconoCategoria(nombre: string | null): NombreIcono {
  if (!nombre) return "cat_otro";
  const n = normalizar(nombre);
  return REGLAS.find((r) => r.palabras.some((p) => n.includes(p)))?.icono ?? "cat_otro";
}

/**
 * Reparte un tono distinto a cada categoría.
 *
 * Dos pasadas, y el orden importa: primero se sirven las que TIENEN una preferencia
 * clara por su nombre, y solo después las que no. Si se hiciera en una sola pasada, una
 * categoría sin nombre reconocible podría quedarse con el azul antes de que llegara
 * "Bebidas", y entonces las bebidas saldrían de cualquier color.
 *
 * Con más categorías que tonos la paleta se repite —no hay ocho colores distinguibles
 * más allá de eso—, pero se repite lo más lejos posible: la novena categoría vuelve al
 * primer tono, con siete categorías de por medio.
 */
export function asignarEstilos(
  categorias: { clave: string; nombre: string | null }[],
): Map<string, EstiloCategoria> {
  const asignado = new Map<string, EstiloCategoria>();
  const tomados = new Set<number>();

  /** El primer tono libre a partir de uno dado, dando la vuelta si hace falta. */
  function tomar(desde: number): number {
    for (let i = 0; i < PALETA.length; i++) {
      const slot = (desde + i) % PALETA.length;
      if (!tomados.has(slot)) {
        tomados.add(slot);
        return slot;
      }
    }
    // Más categorías que tonos: se reinicia el reparto para volver a alejarlas entre sí.
    tomados.clear();
    tomados.add(desde % PALETA.length);
    return desde % PALETA.length;
  }

  const conRegla: { clave: string; icono: NombreIcono; preferido: number }[] = [];
  const sinRegla: { clave: string }[] = [];

  for (const { clave, nombre } of categorias) {
    const n = nombre ? normalizar(nombre) : "";
    const regla = nombre ? REGLAS.find((r) => r.palabras.some((p) => n.includes(p))) : undefined;

    if (regla) conRegla.push({ clave, icono: regla.icono, preferido: regla.preferido });
    else sinRegla.push({ clave });
  }

  for (const { clave, icono, preferido } of conRegla) {
    asignado.set(clave, { icono, ...PALETA[tomar(preferido)] });
  }

  // Las que no coinciden con ninguna regla se reparten lo que quede, en orden.
  let cursor = 0;
  for (const { clave } of sinRegla) {
    const slot = tomar(cursor);
    cursor = slot + 1;
    asignado.set(clave, { icono: "cat_otro", ...PALETA[slot] });
  }

  return asignado;
}
