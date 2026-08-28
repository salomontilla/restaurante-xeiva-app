import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

/**
 * Campo de texto.
 *
 * DELINEADO Y ALTO, al estilo de los campos de Material: 48px de alto, radio de 12px y
 * un borde que se ENGROSA al enfocar en vez de encenderse con un halo. El halo de tres
 * píxeles que traía shadcn se ve bien en una captura y estorba en una pantalla llena de
 * campos: seis halos encendidos a la vez son seis cosas pidiendo atención.
 *
 * `text-base` (16px) no es un capricho de tamaño: por debajo de 16px, Safari en iPhone
 * hace zoom automático al enfocar un campo, y el mesero se queda con la pantalla
 * ampliada a mitad de un pedido.
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        [
          "h-12 w-full min-w-0 rounded-[var(--r-sm)] px-4 text-base",
          "border border-input bg-card text-foreground",
          "transition-[border-color,box-shadow,background-color] duration-[140ms] ease-[cubic-bezier(0.2,0,0,1)]",
          "placeholder:text-muted-foreground/70",
          "hover:border-foreground/25",
          // El borde de 2px se hace con un anillo hacia adentro: no mueve el layout.
          "outline-none focus-visible:border-[var(--marca-500)] focus-visible:shadow-[inset_0_0_0_1px_var(--marca-500)]",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60",
          "aria-invalid:border-destructive aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)]",
          "file:inline-flex file:h-8 file:border-0 file:bg-transparent file:font-medium file:text-foreground",
        ].join(" "),
        className
      )}
      {...props}
    />
  )
}

export { Input }
