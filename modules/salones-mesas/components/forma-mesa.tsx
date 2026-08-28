import { cn } from "@/lib/utils";

/**
 * La mesa dibujada con sus sillas de verdad.
 *
 * Una mesa de 6 puestos sale con 6 sillas; una de 4, con 4. No es adorno: en el panel de
 * salones el admin está montando la distribución del comedor, y la pregunta que se hace
 * mirando la pantalla es "¿esta mesa es la grande o la chica?". Un recuadro con el número
 * "6" adentro obliga a leer; una mesa con seis sillas alrededor se reconoce sin leer.
 *
 * CÓMO SE REPARTEN LAS SILLAS. Es la distribución real de un comedor, no un círculo de
 * sillas repartidas por igual:
 *
 *   1–2 puestos   mesa redonda, las sillas enfrentadas
 *   3 puestos     mesa cuadrada: dos a los lados y una en la cabecera
 *   4 puestos     mesa cuadrada: una por lado (el clásico "4 tops")
 *   5 o más       mesa rectangular: UNA silla en cada cabecera y el resto repartido
 *                 entre los dos costados largos, que es como se sienta la gente en una
 *                 mesa larga. Con 8: 1 + 3 + 3 + 1.
 *
 * El tablero CRECE con las sillas del costado, así que una mesa de 10 se ve larga de
 * verdad y no como una de 4 con sillas amontonadas.
 */

/** Geometría en unidades del `viewBox`. Todo lo demás se deriva de aquí. */
const SILLA_LARGO = 22;
const SILLA_GRUESO = 9;
const SEPARACION = 5;
const ANCHO_TABLERO = 62;
const PASO_SILLA = 28;

type Reparto = {
  arriba: number;
  abajo: number;
  izquierda: number;
  derecha: number;
  redonda: boolean;
};

/**
 * Cuántas sillas van en cada lado.
 *
 * Se exporta para poder probarlo aparte: es la única parte de esto con lógica de verdad,
 * y equivocarse aquí dibuja una mesa de 6 con 5 sillas sin que nadie lo note.
 */
export function repartirSillas(puestos: number): Reparto {
  const n = Math.max(0, Math.floor(puestos));

  if (n <= 2) {
    return { arriba: 0, abajo: 0, izquierda: Math.min(n, 1), derecha: n >= 2 ? 1 : 0, redonda: true };
  }

  if (n === 3) return { arriba: 1, abajo: 0, izquierda: 1, derecha: 1, redonda: false };
  if (n === 4) return { arriba: 1, abajo: 1, izquierda: 1, derecha: 1, redonda: false };

  // 5 o más: una en cada cabecera, el resto a los costados. Si sobra impar, se sienta a
  // la izquierda — que es donde el ojo empieza a contar.
  const costados = n - 2;
  return {
    arriba: 1,
    abajo: 1,
    izquierda: Math.ceil(costados / 2),
    derecha: Math.floor(costados / 2),
    redonda: false,
  };
}

export function FormaMesa({
  puestos,
  className,
  /** Color del tablero. Las sillas siempre van un paso más claras. */
  tono = "currentColor",
}: {
  puestos: number | null;
  className?: string;
  tono?: string;
}) {
  const n = puestos ?? 0;
  const reparto = repartirSillas(n);

  // El tablero se estira con las sillas del costado más poblado.
  const sillasCostado = Math.max(reparto.izquierda, reparto.derecha, 1);
  const altoTablero = reparto.redonda
    ? ANCHO_TABLERO
    : Math.max(52, sillasCostado * PASO_SILLA + 14);

  const margen = SILLA_GRUESO + SEPARACION;
  const ancho = ANCHO_TABLERO + margen * 2;
  const alto = altoTablero + margen * 2;

  const x0 = margen;
  const y0 = margen;
  const cx = x0 + ANCHO_TABLERO / 2;
  const cy = y0 + altoTablero / 2;

  /** Reparte `cuantas` sillas centradas a lo largo de un tramo. */
  const posiciones = (cuantas: number, centro: number) =>
    Array.from({ length: cuantas }, (_, i) => centro + (i - (cuantas - 1) / 2) * PASO_SILLA);

  return (
    <svg
      viewBox={`0 0 ${ancho} ${alto}`}
      className={cn("h-auto w-full", className)}
      aria-hidden
      role="presentation"
    >
      {/* ── Sillas ─────────────────────────────────────────────────────────
          Van DEBAJO del tablero en el orden de pintado, así que si alguna se
          solapara quedaría por detrás, como en una mesa real. */}
      <g fill={tono} opacity="0.38">
        {posiciones(reparto.arriba, cx).map((x, i) => (
          <rect
            key={`a${i}`}
            x={x - SILLA_LARGO / 2}
            y={y0 - SILLA_GRUESO - SEPARACION}
            width={SILLA_LARGO}
            height={SILLA_GRUESO}
            rx={SILLA_GRUESO / 2}
          />
        ))}
        {posiciones(reparto.abajo, cx).map((x, i) => (
          <rect
            key={`b${i}`}
            x={x - SILLA_LARGO / 2}
            y={y0 + altoTablero + SEPARACION}
            width={SILLA_LARGO}
            height={SILLA_GRUESO}
            rx={SILLA_GRUESO / 2}
          />
        ))}
        {posiciones(reparto.izquierda, cy).map((y, i) => (
          <rect
            key={`i${i}`}
            x={x0 - SILLA_GRUESO - SEPARACION}
            y={y - SILLA_LARGO / 2}
            width={SILLA_GRUESO}
            height={SILLA_LARGO}
            rx={SILLA_GRUESO / 2}
          />
        ))}
        {posiciones(reparto.derecha, cy).map((y, i) => (
          <rect
            key={`d${i}`}
            x={x0 + ANCHO_TABLERO + SEPARACION}
            y={y - SILLA_LARGO / 2}
            width={SILLA_GRUESO}
            height={SILLA_LARGO}
            rx={SILLA_GRUESO / 2}
          />
        ))}
      </g>

      {/* ── Tablero ────────────────────────────────────────────────────────
          Redondo hasta dos puestos, rectangular de ahí en adelante. */}
      {reparto.redonda ? (
        <circle cx={cx} cy={cy} r={ANCHO_TABLERO / 2} fill={tono} opacity="0.7" />
      ) : (
        <rect
          x={x0}
          y={y0}
          width={ANCHO_TABLERO}
          height={altoTablero}
          rx={14}
          fill={tono}
          opacity="0.7"
        />
      )}
    </svg>
  );
}
