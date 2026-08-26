import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

// Montserrat es variable en Google Fonts: un solo archivo cubre 400–700 sin pedir pesos.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Xeiva",
  description: "Toma de pedidos, caja y administración del restaurante",
};

export const viewport: Viewport = {
  // El mesero usa la app de pie y con prisa: sin zoom accidental al tocar un input.
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#fefdfc",
};

/*
 * Desinstalador del service worker en desarrollo — va INLINE en el HTML a propósito.
 *
 * El worker cachea `/_next/static/` con estrategia cache-first, y en Turbopack dev los
 * nombres de chunk salen de la ruta del módulo y NO cambian al editar. Eso crea un
 * círculo vicioso que ya nos costó una sesión entera:
 *
 *   1. hay un worker instalado (basta con haber abierto una vez un build de producción)
 *   2. sirve JS y CSS viejos desde su caché, ignorando el `no-cache` del servidor
 *   3. el código que desinstala el worker vive en un chunk de JS…
 *   4. …que el propio worker sirve desde su caché vieja, así que nunca se ejecuta
 *
 * La salida es entregar el desinstalador por un camino que el worker NO intercepta con
 * caché: el HTML del documento, que va por `networkFirst`. Este script es texto dentro
 * de esa respuesta, así que siempre llega fresco.
 *
 * `NODE_ENV` se sustituye en build, así que en producción esta constante queda en `null`
 * y no se emite ni un byte.
 */
const MATA_SERVICE_WORKER_EN_DEV =
  process.env.NODE_ENV === "production"
    ? null
    : `(function () {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.getRegistrations().then(function (regs) {
    if (!regs.length) return;
    console.warn('[xeiva] Service worker viejo detectado en desarrollo: desinstalando y recargando.');
    Promise.all(regs.map(function (r) { return r.unregister(); }))
      .then(function () { return caches.keys(); })
      .then(function (keys) { return Promise.all(keys.map(function (k) { return caches.delete(k); })); })
      .then(function () { location.reload(); })
      .catch(function () {});
  }).catch(function () {});
})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${montserrat.variable} h-full antialiased`}>
      <head>
        {MATA_SERVICE_WORKER_EN_DEV ? (
          <script dangerouslySetInnerHTML={{ __html: MATA_SERVICE_WORKER_EN_DEV }} />
        ) : null}
      </head>
      <body className="bg-background text-foreground flex min-h-full flex-col">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
