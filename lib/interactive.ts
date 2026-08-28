/**
 * La firma visual de "esto se puede tocar".
 *
 * FASE 3 del rediseño del admin. El diagnóstico fue simétrico y por eso confundía:
 *
 *   · `TableRow` se iluminaba al pasar el mouse, pero ninguna fila del admin es
 *     clicable — prometía algo que no ocurre.
 *   · El recuadro de una mesa SÍ abre un editor y no tenía anillo de foco, así que con
 *     teclado no había forma de ver dónde estabas.
 *
 * O sea: lo que no era interactivo lo anunciaba, y lo que sí lo era se lo callaba.
 *
 * La regla, en dos direcciones:
 *
 *   INTERACTIVO   cambia de fondo al pasar el mouse, tiene anillo de foco visible, y
 *                 —si la superficie ENTERA es el objetivo— lleva un indicador
 *                 permanente. El indicador importa en táctil, donde no hay ni hover ni
 *                 cursor: sin él no queda ninguna señal.
 *
 *   INFORMATIVO   no cambia al pasar el mouse, no recibe foco, no lleva indicador.
 *                 Un dato que se ilumina es un dato que miente.
 */

/**
 * Superficie clicable de nivel 2 (dentro de un bloque).
 *
 * El anillo de foco usa `--ring` y va con `offset` para que se despegue del fondo
 * hundido y se vea también sobre superficies claras.
 */
export const SUPERFICIE_INTERACTIVA =
  "bg-sunken hover:bg-accent focus-visible:ring-ring focus-visible:ring-offset-card transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

/**
 * Bloque clicable de nivel 1 (una tarjeta que navega).
 *
 * No lleva `bg-*`: el color lo pone quien la use (las tarjetas de sección van con el
 * tinte de su sección). Aquí solo va lo que comunica que se toca.
 */
export const BLOQUE_INTERACTIVO =
  "focus-visible:ring-ring focus-visible:ring-offset-workspace transition-shadow outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
