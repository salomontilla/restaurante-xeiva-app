"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"

import { Icono } from "@/components/ui/icon"

// Se quitó la dependencia de `next-themes` que trae shadcn por defecto: la app es de
// tema claro fijo (celular al sol y estación de caja), y no vale agregar un paquete solo
// para leer un tema que nunca cambia.
//
// Los iconos son los mismos de toda la app. El de carga gira: es la única animación
// continua de la interfaz y solo existe mientras algo está de verdad en curso.
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <Icono nombre="listo" />,
        info: <Icono nombre="aviso" />,
        warning: <Icono nombre="aviso" />,
        error: <Icono nombre="cerrar" />,
        loading: <Icono nombre="actualizar" className="animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          // Los avisos comparten el radio de las hojas: son la misma familia de formas.
          "--border-radius": "var(--r-md)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast font-body shadow-[var(--sombra-3)]",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
