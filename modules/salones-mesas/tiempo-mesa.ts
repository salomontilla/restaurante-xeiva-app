"use client";

import { useEffect, useState } from "react";

/**
 * Cuánto lleva ocupada una mesa.
 *
 * DOS RELOJES, UNA SOLA FUENTE. `opened_at` viene del servidor, así que restarle
 * `Date.now()` —el reloj del navegador— produce duraciones que no existen si la estación
 * de Caja está desajustada; con un desfase grande salen negativas, y una mesa que lleva
 * media hora mostraría «-3 h». Por eso `v_table_map` devuelve también `server_now`: con
 * ese par se calcula UNA vez la diferencia entre los dos relojes y se aplica a todo.
 *
 * NO SE PINTA DE COLOR. La tentación es teñir de ámbar una mesa que lleva mucho, pero el
 * ámbar ya significa «hay algo por imprimir» y el rojo «ocupada». Un cuarto significado
 * sobre los mismos tres tonos rompe el código de color de toda la app. La señal es el
 * ícono de reloj y el número: no cromática.
 */

/** Cada 30 s. Nadie cronometra una mesa al segundo, y repintar el mapa 60 veces por
 *  minuto es gasto puro en una estación que además está en un WiFi malo. */
const TICK_MS = 30_000;

/**
 * La diferencia entre el reloj del servidor y el del navegador, en milisegundos.
 *
 * Positiva si el navegador va atrasado. Se recalcula en cada refresco del mapa, así que
 * también absorbe un ajuste de hora a mitad de jornada.
 */
export function desfaseDeReloj(serverNow: string | null | undefined): number {
  if (!serverNow) return 0;
  const servidor = Date.parse(serverNow);
  return Number.isFinite(servidor) ? servidor - Date.now() : 0;
}

/**
 * `"2026-08-30T01:00:30Z"` → `"1 h 18"`.
 *
 * Formato corto a propósito: cabe bajo el mueble de la mesa, junto a la cifra. La
 * unidad va con espacio ("18 min", no "18min") porque es como se lee en voz alta.
 */
export function formatearDuracion(
  desde: string | null | undefined,
  desfaseMs = 0,
  ahora = Date.now(),
): string | null {
  if (!desde) return null;

  const inicio = Date.parse(desde);
  if (!Number.isFinite(inicio)) return null;

  const minutos = Math.floor((ahora + desfaseMs - inicio) / 60_000);

  /*
   * Negativo solo puede venir de un reloj imposible de corregir. Se muestra como recién
   * abierta en vez de un número absurdo: la mesa acaba de aparecer, que es lo único
   * cierto que se puede decir.
   */
  if (minutos < 1) return "recién";
  if (minutos < 60) return `${minutos} min`;

  const horas = Math.floor(minutos / 60);

  /*
   * Más de un día es una anomalía de operación —la mesa que nadie cerró—, no una mesa
   * larga. Se dice en días para que se lea como lo que es: algo que hay que revisar.
   */
  if (horas >= 24) {
    const dias = Math.floor(horas / 24);
    return `${dias} ${dias === 1 ? "día" : "días"}`;
  }

  // `1 h 05` y no `1 h 5`: con dos dígitos la columna de tiempos queda alineada.
  return `${horas} h ${String(minutos % 60).padStart(2, "0")}`;
}

/**
 * Un reloj que avanza para que las duraciones se refresquen solas.
 *
 * Devuelve una marca de tiempo que cambia cada 30 s. Se apaga cuando no hay ninguna mesa
 * ocupada: sin nada que contar, un intervalo corriendo es solo batería.
 */
export function useReloj(activo: boolean): number {
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    if (!activo) return;
    const t = setInterval(() => setAhora(Date.now()), TICK_MS);
    return () => clearInterval(t);
  }, [activo]);

  return ahora;
}
