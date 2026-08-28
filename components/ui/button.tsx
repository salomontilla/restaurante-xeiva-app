import * as React from "react"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * El botón.
 *
 * SILUETA DE PÍLDORA. Es el rasgo que más rápido cambia el carácter de una interfaz:
 * un botón de 6px de radio se lee "programa de escritorio", uno completamente redondo
 * se lee "aplicación". Va en todos los tamaños, así que el ojo reconoce un control
 * antes de leer su etiqueta.
 *
 * GRAMÁTICA — el peso dice la CONSECUENCIA, no la estética:
 *
 *   default      la acción que define la pantalla: crea, cobra, avanza. UNA por
 *                pantalla o por bloque. Si hay dos, una de las dos no lo es.
 *   tonal        acción frecuente y secundaria. Lleva el rojo de la marca pero como
 *                tinte, no como relleno: pertenece a Xeiva sin competir con la principal.
 *   outline      acción real, neutra, sin urgencia.
 *   ghost        mantenimiento: poco frecuente y su ausencia no bloquea nada.
 *   destructive  quita algo del alcance de otros (dar de baja, anular).
 *   selected     NO es una acción: dice qué está activo ahora.
 *   success      solo donde confirmar es literalmente "salió bien".
 *
 * POR QUÉ EL PRIMARIO ES EL ROJO DE LA MARCA Y EL DESTRUCTIVO NO ES ROJO PLENO.
 * En una caja registradora conviven "Cobrar" y "Anular", y si las dos fueran un relleno
 * rojo el error sería caro. Se separan por SILUETA antes que por tono: el primario va
 * relleno, el destructivo NUNCA — va delineado sobre fondo claro. Una silueta distinta
 * se distingue de reojo; dos rojos parecidos, no. Encima el destructivo usa el carmín
 * (`--destructive`, tono 12), desplazado del rojo de marca (tono 24), así que tampoco
 * son el mismo rojo.
 */
const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 items-center justify-center gap-2",
    "rounded-full border border-transparent whitespace-nowrap select-none",
    "font-button font-semibold",
    // La curva y la duración salen del sistema: todos los controles se mueven igual.
    "transition-[background-color,box-shadow,border-color,color,transform] duration-[140ms] ease-[cubic-bezier(0.2,0,0,1)]",
    // Hundimiento al pulsar. Es la única respuesta táctil que tiene una pantalla.
    "active:not-aria-[haspopup]:scale-[0.97]",
    "outline-none focus-visible:ring-4 focus-visible:ring-ring/25 focus-visible:border-ring",
    "disabled:pointer-events-none disabled:opacity-45",
    "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "bg-[var(--marca-600)] text-white",
          "shadow-[var(--sombra-1)]",
          "hover:bg-[var(--marca-500)] hover:shadow-[var(--sombra-2)]",
        ].join(" "),

        tonal: [
          "bg-[var(--marca-100)] text-[var(--marca-700)]",
          "hover:bg-[var(--marca-200)]",
        ].join(" "),

        outline: [
          "border-border bg-card text-foreground",
          "hover:bg-muted hover:border-foreground/25",
          "aria-expanded:bg-muted",
        ].join(" "),

        secondary: "bg-secondary text-secondary-foreground hover:bg-accent",

        ghost: "text-foreground hover:bg-muted aria-expanded:bg-muted",

        /*
         * Estado seleccionado de un grupo de opciones (filtros, chips de categoría).
         * Relleno CLARO con borde marcado, nunca el relleno de la principal: un filtro
         * activo no hace nada, solo informa.
         */
        selected:
          "border-foreground/35 bg-foreground/[0.06] text-foreground font-bold hover:bg-foreground/[0.09]",

        /* Delineado, jamás relleno. Ver la nota de arriba. */
        destructive: [
          "border-destructive/30 bg-transparent text-destructive",
          "hover:bg-destructive/8 hover:border-destructive/55",
          "focus-visible:ring-destructive/20",
        ].join(" "),

        success:
          "bg-success text-success-foreground shadow-[var(--sombra-1)] hover:brightness-110",

        link: "text-[var(--marca-700)] underline-offset-4 hover:underline",
      },
      size: {
        /*
         * 44px es el mínimo táctil de las guías de iOS y Android, y aquí es el DEFECTO
         * y no una excepción para el mesero: Caja también trabaja de pie y con prisa.
         */
        default: "h-11 px-5 text-sm [&_svg]:size-[1.15em]",
        xs: "h-8 px-3 text-xs [&_svg]:size-[1.05em]",
        sm: "h-9 px-4 text-[0.8125rem] [&_svg]:size-[1.1em]",
        lg: "h-13 px-7 text-base [&_svg]:size-[1.2em]",
        icon: "size-11 [&_svg]:size-[1.25em]",
        "icon-xs": "size-8 [&_svg]:size-[1.05em]",
        "icon-sm": "size-9 [&_svg]:size-[1.1em]",
        "icon-lg": "size-13 [&_svg]:size-[1.3em]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  nativeButton,
  render,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      render={render}
      nativeButton={nativeButton ?? inferNativeButton(render)}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

/**
 * Deduce `nativeButton` a partir de lo que se vaya a renderizar.
 *
 * Base UI asume `nativeButton: true` y avisa en consola si el `render` produce otra cosa,
 * porque un elemento que no es `<button>` pierde la semantica nativa: no envia
 * formularios, no responde a la barra espaciadora y `disabled` no lo deshabilita.
 *
 * En este proyecto el caso real es `render={<Link />}`, que sale como `<a>`. Se resuelve
 * aqui y no en cada llamada —hay nueve— porque un `nativeButton={false}` repetido nueve
 * veces es un `nativeButton` olvidado en la decima, y el sintoma seria silencioso: un
 * boton "Cobrar" deshabilitado que igual navega, porque Base UI solo bloquea el clic
 * (con `preventDefault`) cuando sabe que esta tratando con un no-boton.
 *
 * Solo decide cuando hay certeza. Si `render` es una funcion, o un componente que a su vez
 * pinta un `<button>` de verdad, la llamada tiene que pasar `nativeButton` explicitamente:
 * lo que venga por props siempre manda sobre esta deduccion.
 */
function inferNativeButton(render: ButtonPrimitive.Props["render"]): boolean | undefined {
  if (!React.isValidElement(render)) {
    return undefined
  }
  return render.type === "button"
}

export { Button, buttonVariants }
