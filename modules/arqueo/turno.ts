"use client";

import { useCallback, useEffect, useState } from "react";

import { getBrowserClient } from "@/lib/supabase/browser";
import { isNetworkError, reportReachable, reportUnreachable } from "@/modules/offline/connection";

/**
 * ¿Ya empezó el turno?
 *
 * El restaurante abre solo domingos y festivos, y "hay turno" ya es un hecho registrado:
 * una sesión de caja abierta. Esto lo expone a la pantalla del mesero para poder decirle
 * ANTES de que toque una mesa, en vez de rebotarlo con un error después de haber
 * decidido.
 *
 * Pasa por el RPC `caja_esta_abierta` y no por una consulta a `cash_sessions` porque esa
 * tabla está cerrada a caja y admin (política `cash_sessions_select`), y con razón: lleva
 * base, conteos y descuadres, que no son asunto del mesero. El RPC devuelve un booleano y
 * nada más.
 */
export type EstadoTurno = "abierto" | "cerrado" | "sin-saber";

/** Cada minuto, igual que el heartbeat del mapa de Caja. Abrir la caja no es urgente. */
const REFRESCO_MS = 60_000;

export function useTurno(conexion: "online" | "offline" | string): {
  turno: EstadoTurno;
  recargar: () => Promise<void>;
} {
  /*
   * Arranca en "sin-saber" y NO en "cerrado". La diferencia importa: mientras no haya
   * respuesta, bloquear la pantalla sería acusar al mesero de algo que todavía no se
   * comprobó. Hasta que el servidor conteste, la pantalla se comporta como siempre.
   */
  const [turno, setTurno] = useState<EstadoTurno>("sin-saber");

  const recargar = useCallback(async () => {
    try {
      const { data, error } = await getBrowserClient().rpc("caja_esta_abierta");

      if (error) {
        if (isNetworkError(error)) reportUnreachable();
        /*
         * Sin respuesta se conserva lo último que se supo. Pasar a "cerrado" ante un
         * error de red sería mentir: la caja puede estar perfectamente abierta y ser el
         * WiFi el que falla, y el mesero vería un bloqueo que no existe.
         */
        return;
      }

      reportReachable();
      setTurno(data ? "abierto" : "cerrado");
    } catch (error) {
      if (isNetworkError(error)) reportUnreachable();
    }
  }, []);

  useEffect(() => {
    // Aplazado un tick para no llamar a setState desde el cuerpo del efecto, igual que
    // en `use-table-map.ts`: eso dispara renders en cascada.
    const inicial = setTimeout(() => void recargar(), 0);
    const t = setInterval(() => void recargar(), REFRESCO_MS);
    return () => {
      clearTimeout(inicial);
      clearInterval(t);
    };
  }, [recargar]);

  // Al volver la señal se pregunta de inmediato: es justo cuando el dato pudo cambiar.
  useEffect(() => {
    if (conexion !== "online") return;
    const t = setTimeout(() => void recargar(), 0);
    return () => clearTimeout(t);
  }, [conexion, recargar]);

  return { turno, recargar };
}
