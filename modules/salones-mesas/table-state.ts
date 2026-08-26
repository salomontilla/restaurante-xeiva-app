/**
 * El estado visual de una mesa, en un solo lugar.
 *
 * Caja y el mesero pintan la misma mesa desde fuentes distintas —Caja desde una vista
 * de Postgres en vivo, el mesero desde IndexedDB— y antes cada pantalla elegía sus
 * clases por su cuenta. Cuando el dueño dice "las libres en verde y las ocupadas en
 * rojo", eso tiene que cambiar en un archivo, no en dos componentes.
 *
 * El orden de prioridad importa y no es alfabético: una mesa con comida sin imprimir se
 * pinta como `por-imprimir` aunque también esté ocupada, porque esa es la única de las
 * tres que le pide una acción a alguien.
 */

export type TableState =
  /** Nadie la ha tomado. Verde: el mesero puede tomarla. */
  | "libre"
  /** Ocupada y al día. Rojo: hay gente comiendo, no hay nada pendiente. */
  | "ocupada"
  /** Ocupada y con líneas sin imprimir. Ámbar: Cocina todavía no sabe de esa comida. */
  | "por-imprimir";

export type MeseroTableState = TableState | "mia" | "ajena";

/** Clases del recuadro de la mesa. `interactive` agrega el hover; las ajenas no lo llevan. */
export function tableCardClasses(state: MeseroTableState, interactive = true): string {
  switch (state) {
    case "libre":
      return [
        "border-success/50 bg-success/5 text-success-foreground",
        interactive && "hover:border-success hover:bg-success/10",
      ]
        .filter(Boolean)
        .join(" ");

    case "por-imprimir":
      // Ámbar y con anillo: es lo único de esta pantalla que exige que alguien actúe.
      return [
        "border-warning bg-warning/10 ring-warning/40 ring-2",
        interactive && "hover:bg-warning/20",
      ]
        .filter(Boolean)
        .join(" ");

    case "mia":
      // La mesa propia del mesero: rojo lleno, es donde va a trabajar.
      return ["border-primary bg-primary/10", interactive && "hover:bg-primary/15"]
        .filter(Boolean)
        .join(" ");

    case "ajena":
      // Ocupada pero de otro mesero: se lee "ocupada" (rojo) sin invitar a tocarla.
      return "border-primary/25 bg-primary/[0.04] text-muted-foreground";

    case "ocupada":
    default:
      return ["border-primary bg-primary/10", interactive && "hover:bg-primary/15"]
        .filter(Boolean)
        .join(" ");
  }
}

/** Etiqueta corta para el chip de estado. */
export const TABLE_STATE_LABEL: Record<MeseroTableState, string> = {
  libre: "Libre",
  ocupada: "Ocupada",
  "por-imprimir": "Por imprimir",
  mia: "Mía",
  ajena: "Ocupada",
};

/**
 * Acento por salón.
 *
 * El problema que resuelve NO es estético: los salones se veían iguales y la gente
 * marcaba mesas del salón equivocado. "Mesa 3" existe en Mango y en Frente, y con dos
 * encabezados grises idénticos el ojo se salta la frontera al hacer scroll.
 *
 * Por eso el color del salón se aplica en cuatro puntos a la vez —barra sólida de
 * encabezado, fondo tenue de la sección, borde del contenedor y etiqueta en CADA mesa—
 * y no solo en el título. La etiqueta en la mesa es la que de verdad evita el error,
 * porque está donde se toma la decisión: en el momento de tocar, no al leer el título
 * que quedó tres dedos más arriba.
 *
 * Los tonos evitan a propósito el verde, el rojo y el ámbar de los estados: el color
 * del salón nunca debe leerse como si fuera el estado de la mesa.
 */
type RoomAccent = {
  /** Barra sólida del encabezado: color de fondo + color de texto encima. */
  header: string;
  /** Fondo muy tenue de la sección completa. */
  surface: string;
  /** Borde del contenedor de la sección. */
  border: string;
  /** Etiqueta pequeña que va dentro de cada mesa. */
  tag: string;
};

const ROOM_ACCENTS: RoomAccent[] = [
  {
    header: "bg-[oklch(0.45_0.13_255)] text-white",
    surface: "bg-[oklch(0.975_0.012_255)]",
    border: "border-[oklch(0.88_0.04_255)]",
    tag: "text-[oklch(0.45_0.13_255)]",
  },
  {
    header: "bg-[oklch(0.45_0.12_310)] text-white",
    surface: "bg-[oklch(0.975_0.012_310)]",
    border: "border-[oklch(0.88_0.04_310)]",
    tag: "text-[oklch(0.45_0.12_310)]",
  },
  {
    header: "bg-[oklch(0.45_0.10_200)] text-white",
    surface: "bg-[oklch(0.975_0.012_200)]",
    border: "border-[oklch(0.88_0.04_200)]",
    tag: "text-[oklch(0.45_0.10_200)]",
  },
  {
    header: "bg-[oklch(0.45_0.11_285)] text-white",
    surface: "bg-[oklch(0.975_0.012_285)]",
    border: "border-[oklch(0.88_0.04_285)]",
    tag: "text-[oklch(0.45_0.11_285)]",
  },
  {
    header: "bg-[oklch(0.42_0.08_170)] text-white",
    surface: "bg-[oklch(0.975_0.010_170)]",
    border: "border-[oklch(0.88_0.03_170)]",
    tag: "text-[oklch(0.42_0.08_170)]",
  },
  {
    header: "bg-[oklch(0.40_0.05_60)] text-white",
    surface: "bg-[oklch(0.975_0.008_60)]",
    border: "border-[oklch(0.88_0.02_60)]",
    tag: "text-[oklch(0.40_0.05_60)]",
  },
];

export function roomAccent(roomId: string): RoomAccent {
  // Hash estable: el mismo salón conserva su color entre sesiones y entre dispositivos,
  // que es lo que permite reconocerlo de un vistazo.
  let hash = 0;
  for (let i = 0; i < roomId.length; i += 1) {
    hash = (hash * 31 + roomId.charCodeAt(i)) >>> 0;
  }
  return ROOM_ACCENTS[hash % ROOM_ACCENTS.length];
}
