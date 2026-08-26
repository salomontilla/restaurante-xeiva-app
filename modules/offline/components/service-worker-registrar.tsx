"use client";

import { useEffect } from "react";

/**
 * Registra el service worker que hace que la app cargue sin señal.
 *
 * `new URL(..., import.meta.url)` es la forma que documenta Next 16: así Turbopack
 * compila el worker como un bundle aparte y le pone su propio hash.
 *
 * Solo se monta dentro de la vista de mesero: Caja y Admin están en una estación fija
 * con red cableada y no ganan nada con un service worker (y sí perderían claridad al
 * depurar). Ojo: el `scope: "/"` hace que, una vez instalado, controle TODO el sitio —
 * incluido `/login` y `/caja`—, no solo `/mesero`.
 *
 * EN DESARROLLO NO SE REGISTRA, y esto costó una tarde de depuración.
 *
 * El worker cachea `/_next/static/` con estrategia cache-first, apoyado en que los
 * assets del build llevan hash en el nombre y son inmutables. Eso es cierto en
 * producción y FALSO en Turbopack dev: ahí los nombres salen de la ruta del módulo
 * (`[root-of-the-server]__1v8k1jc._.css`) y no cambian al editar el archivo. Resultado:
 * el worker congelaba el CSS y el JS de la primera visita y los servía para siempre,
 * ignorando el `Cache-Control: no-cache` del servidor de desarrollo.
 *
 * Los síntomas no se parecían a un problema de caché, que es lo que lo hacía difícil:
 * colores del tema que no aparecían, botones sin fondo, y el botón de login que
 * simplemente no se pintaba —HTML nuevo servido por la red contra JS viejo servido por
 * el worker, o sea un desajuste de hidratación.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      void unregisterInDev();
      return;
    }

    // Los service workers solo corren en contexto seguro: localhost o HTTPS. En la LAN
    // del restaurante eso significa un hostname real detrás de Caddy, no una IP.
    navigator.serviceWorker
      .register(new URL("../../../lib/service-worker.ts", import.meta.url), {
        scope: "/",
        updateViaCache: "none",
      })
      .catch(() => {
        // Sin service worker la app sigue funcionando con señal; solo se pierde la
        // carga sin conexión. No vale romperle la pantalla al mesero por esto.
      });
  }, []);

  return null;
}

/**
 * Desinstala el worker en desarrollo y borra lo que dejó cacheado.
 *
 * No basta con dejar de registrarlo: quien ya lo tenga instalado se queda con él y con
 * su caché indefinidamente, porque un service worker sobrevive a que el código deje de
 * registrarlo. Esta función es la salida para esas máquinas — corre sola en la primera
 * carga y deja el navegador limpio.
 */
async function unregisterInDev(): Promise<void> {
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    const hadWorker = registrations.length > 0;

    await Promise.all(registrations.map((registration) => registration.unregister()));

    const names = await caches.keys();
    await Promise.all(
      names.filter((name) => name.startsWith("xeiva-")).map((name) => caches.delete(name)),
    );

    // Las pestañas que ya estaban controladas siguen recibiendo respuestas del worker
    // hasta que se recargan: desinstalarlo no libera la página en curso. Una recarga
    // sola, y solo si de verdad había uno, evita dejar al desarrollador mirando la
    // versión vieja sin saber por qué.
    if (hadWorker && navigator.serviceWorker.controller) {
      window.location.reload();
    }
  } catch {
    // Si el navegador no deja tocar las cachés, no vale romper la app por eso.
  }
}

/** Le pide al service worker que borre sus cachés. Se usa al cerrar sesión. */
export async function clearServiceWorkerCaches(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration();
  registration?.active?.postMessage({ type: "XEIVA_CLEAR_CACHES" });
}
