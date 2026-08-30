"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * El salón fijado del mesero.
 *
 * Cada mesero atiende casi siempre el mismo salón, y con tres o cuatro en la pantalla el
 * suyo puede quedar de tercero: cada vez que vuelve a la lista tiene que bajar a
 * buscarlo. Fijarlo lo sube al tope y ahí se queda.
 *
 * VIVE EN EL CELULAR, no en la base. Es una preferencia de ESTE aparato y de este
 * mesero: no hace falta consultarla, no hay que sincronizarla, y funciona sin señal —
 * que es la condición de todo lo que hace el mesero. Guardarla en el servidor obligaría
 * a una consulta más para algo que a nadie más le importa.
 *
 * La clave lleva el id del mesero porque un mismo celular puede pasar de una persona a
 * otra entre turnos, y el salón de uno no tiene por qué aparecerle fijado al siguiente.
 *
 * SE LEE CON `useSyncExternalStore` y no con `useState` + `useEffect`. `localStorage` es
 * literalmente un almacén externo a React, que es para lo que existe este hook: entrega
 * el valor correcto en el primer render del cliente, declara aparte qué devolver en el
 * servidor —donde `localStorage` no existe— y evita el parpadeo de pintar sin fijado y
 * corregir un instante después.
 */
const PREFIJO = "xeiva:salon-fijado:";

/** Quien esté montado se entera del cambio, aunque sean dos listas a la vez. */
const oyentes = new Set<() => void>();

function avisar() {
  for (const oyente of oyentes) oyente();
}

function subscribe(oyente: () => void): () => void {
  oyentes.add(oyente);
  // `storage` cubre el caso de dos pestañas abiertas en el mismo celular.
  window.addEventListener("storage", oyente);
  return () => {
    oyentes.delete(oyente);
    window.removeEventListener("storage", oyente);
  };
}

function leer(waiterId: string): string | null {
  try {
    return window.localStorage.getItem(PREFIJO + waiterId);
  } catch {
    // Modo privado o almacenamiento bloqueado: sin fijado, y la pantalla sigue igual.
    return null;
  }
}

export function useSalonFijado(waiterId: string) {
  const salonFijado = useSyncExternalStore(
    subscribe,
    () => leer(waiterId),
    // En el servidor no hay nada fijado: es lo mismo que ve el primer render del cliente
    // si no hay preferencia guardada, así que la hidratación no se rompe.
    () => null,
  );

  const fijar = useCallback(
    (roomId: string | null) => {
      try {
        if (roomId) window.localStorage.setItem(PREFIJO + waiterId, roomId);
        else window.localStorage.removeItem(PREFIJO + waiterId);
      } catch {
        // Sin almacenamiento no se puede fijar; la pantalla se queda como estaba.
        return;
      }
      avisar();
    },
    [waiterId],
  );

  /** Alterna: fija el que se toca, o lo suelta si ya estaba fijado. */
  const alternar = useCallback(
    (roomId: string) => fijar(salonFijado === roomId ? null : roomId),
    [fijar, salonFijado],
  );

  return { salonFijado, fijar, alternar };
}

/**
 * Ordena los salones dejando el fijado de primero.
 *
 * El resto conserva su orden original —el que definió el admin— en vez de reordenarse:
 * fijar uno no debe barajar los demás, porque el mesero también los reconoce por su
 * posición.
 */
export function ordenarConFijadoPrimero<T>(
  salones: T[],
  idDe: (salon: T) => string,
  salonFijado: string | null,
): T[] {
  if (!salonFijado) return salones;

  const fijado = salones.filter((s) => idDe(s) === salonFijado);
  if (fijado.length === 0) return salones;

  return [...fijado, ...salones.filter((s) => idDe(s) !== salonFijado)];
}
