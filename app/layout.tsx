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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${montserrat.variable} h-full antialiased`}>
      <body className="bg-background text-foreground flex min-h-full flex-col">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
