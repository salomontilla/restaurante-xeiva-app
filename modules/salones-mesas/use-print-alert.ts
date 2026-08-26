"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * El aviso de "hay algo por imprimir" para Caja.
 *
 * El cuello de botella real: el mesero envía el pedido, llega al panel de Caja, y si
 * nadie está mirando la pantalla en ese momento la comanda no baja a Cocina. El pedido
 * queda esperando sin que nadie sepa que está esperando, y el cliente lleva veinte
 * minutos sin comida.
 *
 * Tres avisos, a propósito redundantes, porque cada uno falla en un caso distinto:
 *
 *   1. SONIDO       — funciona con la pestaña de fondo o el cajero de espaldas. Es el
 *                     único que no exige estar mirando.
 *   2. TÍTULO       — "(2) Xeiva" en la pestaña: sirve si el navegador está minimizado
 *                     o si el cajero está en otra pestaña, y sobrevive al silencio.
 *   3. COLOR        — el panel ya pinta esas mesas en ámbar (ver table-state.ts).
 *
 * NO se usa la Notification API a propósito: pide un permiso que, si el cajero niega
 * una vez, no se puede volver a pedir sin meterse a la configuración del navegador. Un
 * aviso que puede quedar apagado para siempre por un clic accidental no sirve para algo
 * de lo que depende que la comida salga.
 *
 * El sonido se sintetiza con WebAudio en vez de cargar un archivo: son dos tonos, pesa
 * cero, y no hay que servir un .mp3 por un WiFi que se cae.
 */

/** Título base de la pestaña de Caja. Se le antepone el contador. */
const BASE_TITLE = "Caja · Xeiva";

export function usePrintAlert(pendingCount: number) {
  // El sonido suena cuando el contador SUBE, no cuando es mayor que cero: si sonara por
  // ser mayor que cero, repetiría en cada refetch del heartbeat (uno por minuto) y el
  // cajero terminaría apagando el volumen.
  const previous = useRef<number | null>(null);
  const audioContext = useRef<AudioContext | null>(null);

  const ding = useCallback(() => {
    try {
      // Se crea al primer uso: un AudioContext creado antes de que el usuario interactúe
      // con la página nace suspendido y no suena.
      audioContext.current ??= new AudioContext();
      const ctx = audioContext.current;
      if (ctx.state === "suspended") void ctx.resume();

      // Dos tonos ascendentes: se distingue del ruido de un local lleno mejor que un
      // pitido plano, y no suena a alarma de error.
      [880, 1174.7].forEach((frequency, index) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        const start = ctx.currentTime + index * 0.16;
        // Ataque y caída suaves: un tono que arranca en seco produce un chasquido.
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.22, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);

        oscillator.connect(gain).connect(ctx.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.3);
      });
    } catch {
      // Sin audio disponible el resto del aviso sigue funcionando. Nunca se rompe el
      // panel por no poder hacer un pitido.
    }
  }, []);

  useEffect(() => {
    const before = previous.current;
    previous.current = pendingCount;

    // El primer render no suena: al abrir el panel con tres mesas pendientes de ayer,
    // un pitido no aporta nada — ya están a la vista.
    if (before !== null && pendingCount > before) ding();
  }, [pendingCount, ding]);

  useEffect(() => {
    document.title = pendingCount > 0 ? `(${pendingCount}) ${BASE_TITLE}` : BASE_TITLE;
    return () => {
      document.title = BASE_TITLE;
    };
  }, [pendingCount]);

  /** Para un botón de "probar sonido": el cajero confirma que se oye antes del servicio. */
  return { testSound: ding };
}
