/**
 * La ilustración del login.
 *
 * ES SVG DIBUJADO, no una imagen descargada, y eso resuelve tres cosas a la vez:
 * escala sin pixelarse en cualquier pantalla, pesa un par de KB de texto que además
 * comprime muy bien, y se pinta con las variables de marca — si mañana el rojo de Xeiva
 * cambia, la ilustración cambia con él. Un PNG habría que rehacerlo.
 *
 * El lenguaje es plano y geométrico: círculos para las cabezas, formas simples para los
 * cuerpos, cero degradados dentro de las figuras y una paleta corta. Es a propósito —
 * una ilustración con volumen y sombreado al lado de una interfaz plana se ve pegada de
 * otro sitio.
 *
 * El orden de las capas importa y es el de una foto real: primero las manchas del
 * fondo, luego las personas, encima la mesa (que tapa la mitad inferior de los cuerpos,
 * que es lo que hace que se lean SENTADAS) y al final la vajilla.
 */
export function IlustracionRestaurante({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 340"
      className={className}
      role="img"
      aria-label="Dos personas compartiendo una mesa en el restaurante"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* ── Manchas de fondo ──────────────────────────────────────────────────
          Formas orgánicas muy tenues. Dan profundidad sin dibujar una escena, y
          evitan que las figuras floten sobre un rectángulo vacío. */}
      <ellipse cx="118" cy="120" rx="96" ry="88" fill="var(--marca-100)" opacity="0.75" />
      <ellipse cx="300" cy="140" rx="86" ry="78" fill="var(--marca-100)" opacity="0.5" />
      <circle cx="352" cy="66" r="16" fill="var(--marca-200)" opacity="0.7" />
      <circle cx="64" cy="52" r="9" fill="var(--marca-200)" opacity="0.55" />

      {/* ── Persona de la izquierda ──────────────────────────────────────────── */}
      <g>
        {/* Cuerpo: un trapecio de hombros con la parte de arriba redondeada. */}
        <path
          d="M78 262 C78 208 96 186 130 186 C164 186 182 208 182 262 Z"
          fill="var(--marca-600)"
        />
        {/* Cuello */}
        <rect x="119" y="150" width="22" height="26" rx="11" fill="#e8b79a" />
        {/* Cabeza */}
        <circle cx="130" cy="130" r="32" fill="#f2c6a8" />
        {/* Pelo: casquete corto. */}
        <path
          d="M98 128 C98 106 112 94 130 94 C148 94 162 106 162 128 C162 116 150 110 130 112 C112 114 102 118 98 128 Z"
          fill="#3d2b25"
        />
        {/* Brazo apoyado en la mesa. */}
        <path
          d="M172 226 C190 230 202 240 206 252"
          stroke="var(--marca-600)"
          strokeWidth="17"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* ── Persona de la derecha ────────────────────────────────────────────── */}
      <g>
        <path
          d="M238 264 C238 214 254 194 286 194 C318 194 334 214 334 264 Z"
          fill="#5f7a8c"
        />
        <rect x="276" y="164" width="20" height="24" rx="10" fill="#c98f68" />
        <circle cx="286" cy="146" r="29" fill="#d99f78" />
        {/* Pelo recogido: casquete más un moño. */}
        <path
          d="M257 144 C257 124 270 113 286 113 C302 113 315 124 315 144 C313 130 302 126 286 127 C268 128 260 133 257 144 Z"
          fill="#2f2320"
        />
        <circle cx="313" cy="140" r="11" fill="#2f2320" />
        {/* Brazo hacia la mesa. */}
        <path
          d="M244 232 C228 238 218 246 214 256"
          stroke="#5f7a8c"
          strokeWidth="16"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* ── La mesa ───────────────────────────────────────────────────────────
          Va DESPUÉS de las figuras: al taparles la mitad inferior es lo que hace
          que se lean sentadas a la mesa y no de pie delante de ella. */}
      <ellipse cx="210" cy="272" rx="152" ry="46" fill="#ffffff" />
      <ellipse cx="210" cy="272" rx="152" ry="46" fill="none" stroke="var(--marca-200)" strokeWidth="2" />
      {/* Faldón: da grosor al tablero. */}
      <path d="M58 272 L58 284 A152 46 0 0 0 362 284 L362 272 Z" fill="var(--marca-100)" />

      {/* ── Vajilla ──────────────────────────────────────────────────────────── */}
      {/* Plato de la izquierda */}
      <ellipse cx="150" cy="268" rx="38" ry="15" fill="var(--marca-50)" />
      <ellipse cx="150" cy="268" rx="38" ry="15" fill="none" stroke="var(--marca-200)" strokeWidth="1.5" />
      <ellipse cx="150" cy="267" rx="20" ry="7" fill="var(--marca-200)" opacity="0.75" />
      {/* Plato de la derecha */}
      <ellipse cx="272" cy="272" rx="34" ry="13" fill="var(--marca-50)" />
      <ellipse cx="272" cy="272" rx="34" ry="13" fill="none" stroke="var(--marca-200)" strokeWidth="1.5" />
      <ellipse cx="272" cy="271" rx="17" ry="6" fill="var(--marca-200)" opacity="0.65" />

      {/* Copa del centro: la vertical que rompe la horizontal de la mesa. */}
      <g>
        <path d="M203 232 L217 232 L214 250 L206 250 Z" fill="#ffffff" stroke="var(--marca-200)" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M204 234 L216 234 L214.4 244 L205.6 244 Z" fill="var(--marca-300)" opacity="0.55" />
        <rect x="208.5" y="249" width="3" height="12" fill="#ffffff" stroke="var(--marca-200)" strokeWidth="1.2" />
        <ellipse cx="210" cy="262" rx="9" ry="3" fill="#ffffff" stroke="var(--marca-200)" strokeWidth="1.2" />
      </g>
    </svg>
  );
}
