import type { Metadata, Viewport } from "next";
import { Lato, Montserrat } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

/*
 * DOS FAMILIAS, TRES TRABAJOS.
 *
 *   Montserrat  titulos y controles. Geometrica, de mayusculas anchas: manda.
 *   Lato        el cuerpo. Humanista, de aperturas amplias, hecha para leerse a
 *               tamano pequeno, que es todo el texto de un pedido.
 *
 * Que los botones vayan en Montserrat y el parrafo en Lato es lo que hace que un
 * control se distinga de una frase antes incluso de leerlo. No hace falta una tercera
 * familia para eso: basta con que las dos que hay no se parezcan.
 *
 * Las dos van por `next/font/google`, que las descarga EN EL BUILD y las sirve desde el
 * propio dominio. No hay peticion a `fonts.googleapis.com` en ejecucion: importa mas
 * aqui que en otro proyecto, porque el mesero abre la app en una zona con WiFi
 * intermitente y una fuente que no llega deja la pantalla en la de respaldo.
 */
const montserrat = Montserrat({
  variable: "--fuente-titulo",
  subsets: ["latin"],
  display: "swap",
});

const lato = Lato({
  variable: "--fuente-cuerpo",
  subsets: ["latin"],
  // Lato no es variable: hay que pedir los pesos uno a uno. Cuatro cubren todo lo que
  // usa la interfaz sin traer archivos que nadie va a pintar.
  weight: ["400", "700", "900"],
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
  themeColor: "#f4f5f7",
  // La barra de navegación va abajo y flotando: el navegador debe pintar detrás de ella.
  viewportFit: "cover",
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
    <html
      lang="es"
      className={`${montserrat.variable} ${lato.variable} h-full antialiased`}
    >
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
