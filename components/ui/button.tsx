import * as React from "react"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        /*
         * El boton principal es NEUTRO oscuro, no verde ni rojo.
         *
         * Pasamos por las dos: rojo (el de la marca) chocaba con el rojo de anular una
         * linea impresa, y verde funcionaba pero gastaba un tono que hace falta para
         * decir "mesa libre". Con la interfaz en neutro, el color queda libre para
         * significar UNA cosa: estado.
         *
         * Un relleno oscuro se lee como "esta es la accion" sin ambiguedad, y ademas
         * separa mejor de los secundarios que dos colores compitiendo.
         *
         * EL BORDE NO ES DECORACION: varios de estos botones se ven deshabilitados en su
         * estado normal —"Enviar" sin nada pendiente— y un relleno atenuado sin borde
         * sobre fondo blanco se lee como un hueco. Con borde propio conserva su silueta.
         */
        default: "border-primary bg-primary text-primary-foreground hover:bg-primary/85",
        /* Verde: SOLO donde confirmar es literalmente "quedo listo/correcto". */
        success:
          "border-success bg-success text-success-foreground hover:bg-success/90",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "border-destructive/25 bg-destructive/10 text-destructive hover:bg-destructive/20 hover:border-destructive/40 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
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
