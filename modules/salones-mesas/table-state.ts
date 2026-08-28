/**
 * El estado visual de una mesa, en un solo lugar.
 *
 * Caja y el mesero pintan la misma mesa desde fuentes distintas —Caja desde una vista
 * de Postgres en vivo, el mesero desde IndexedDB— así que las clases viven aquí y no en
 * cada componente.
 *
 * El orden de prioridad importa y no es alfabético: una mesa con comida sin imprimir se
 * pinta como `por-imprimir` aunque también esté ocupada, porque esa es la única de las
 * tres que le pide una acción a alguien.
 */

export type TableState =
  /** Nadie la ha tomado. */
  | "libre"
  /** Ocupada y al día: hay gente comiendo, no hay nada pendiente. */
  | "ocupada"
  /** Ocupada y con líneas sin imprimir: Cocina todavía no sabe de esa comida. */
  | "por-imprimir";

export type MeseroTableState = TableState | "mia" | "ajena";

/**
 * Clases del recuadro de la mesa.
 *
 * MINIMALISTA: fondo lavado al 8%, borde de UN píxel, sin anillos ni sombras. La
 * jerarquía la hacen el espacio y la tipografía; el color solo matiza.
 *
 * Antes se probó el color pleno (demasiado duro en una pantalla llena de mesas que se
 * mira toda la jornada) y el pastel (mejor, pero seguía siendo mucho color junto a los
 * botones verdes y los seis acentos de salón). Con la interfaz ya neutra, el lavado
 * basta: no compite con nada, porque no hay nada más con color en pantalla.
 *
 * El color NO viaja solo. Los tres estados están casi a la misma luminosidad, así que
 * para alguien con daltonismo son el mismo gris — por eso `TABLE_STATE_LABEL` se pinta
 * SIEMPRE. Si alguien quita esa etiqueta, la pantalla deja de ser accesible.
 */
export function tableCardClasses(state: MeseroTableState, interactive = true): string {
  /*
   * OJO: cada clase va como un literal COMPLETO y suelto en un arreglo. Nunca pegada a
   * una interpolación, así:
   *
   *     return `bg-NOMBRE-surface` + interpolación;   // ← NO
   *
   * El escáner de Tailwind extrae candidatos del texto del fuente, y `bg-occupied-surface`
   * pegado a `${` no queda como palabra suelta: la utilidad no se genera. El token sigue
   * existiendo en `:root`, así que no hay error de compilación ni aviso — simplemente la
   * mesa sale sin fondo. Ya pasó con `bg-occupied-surface`, y las otras tres se salvaron
   * de casualidad porque aparecían sueltas en otro archivo.
   */
  const hover = interactive ? "hover:border-foreground/25" : "";

  switch (state) {
    case "libre":
      return ["border-success/30", "bg-success-surface", hover].filter(Boolean).join(" ");

    case "por-imprimir":
      // Único caso con borde a tono pleno: es lo que exige actuar, y con todo lo demás
      // en un píxel tenue, ese borde ya destaca sin necesidad de anillo.
      return ["border-warning", "bg-warning-surface", hover].filter(Boolean).join(" ");

    case "mia":
    case "ocupada":
      return ["border-occupied/30", "bg-occupied-surface", hover].filter(Boolean).join(" ");

    case "ajena":
      // Ocupada por otro mesero: sin color, porque no hay nada que hacer con ella.
      return "border-border bg-muted/60";

    default:
      return ["border-border", "bg-card", hover].filter(Boolean).join(" ");
  }
}

/** Color del texto que nombra el estado. Es lo que hace legible el código de color. */
export function tableStateTextClass(state: MeseroTableState): string {
  switch (state) {
    case "libre":
      return "text-success";
    case "por-imprimir":
      return "text-warning";
    case "mia":
    case "ocupada":
      return "text-occupied";
    default:
      return "text-muted-foreground";
  }
}

/**
 * Etiqueta del estado. Obligatoria en toda mesa: es el canal que no depende del color.
 *
 * "mia" y "ajena" dicen cosas distintas al mesero aunque las dos sean mesas ocupadas —
 * una la trabaja él y la otra no la puede tocar.
 */
export const TABLE_STATE_LABEL: Record<MeseroTableState, string> = {
  libre: "Libre",
  ocupada: "Ocupada",
  "por-imprimir": "Por imprimir",
  mia: "Mía",
  ajena: "Ocupada",
};

/**
 * Salones.
 *
 * Ya NO llevan color propio, y es un cambio a conciencia.
 *
 * Tuvieron seis acentos (azul, morado, cian…) para que no se confundieran entre sí. Eso
 * resolvió el problema real —marcar la mesa del salón equivocado— pero metió seis tonos
 * más en una pantalla que ya tenía verde, ámbar y rojo de estado: nueve colores, ninguno
 * con un solo significado.
 *
 * Lo que de verdad evita el error no era el color sino el NOMBRE del salón dentro de
 * cada mesa, que está donde se toma la decisión. Eso se queda. La separación entre
 * salones ahora la hacen el encabezado, una línea de un píxel y el espacio en blanco,
 * que es lo que pide un diseño minimalista y no gasta color.
 *
 * Si en el salón resultara que no basta, la vuelta más barata es un punto de color junto
 * al nombre en el encabezado —una sola señal, no cuatro—, no repintar las mesas.
 */
