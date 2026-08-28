"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Icono } from "@/components/ui/icon"

/**
 * La hoja modal.
 *
 * DOS FORMAS SEGÚN EL DISPOSITIVO, y no es un adorno responsive:
 *
 *   · En celular es una HOJA que sube desde abajo, pegada al borde inferior y con las
 *     esquinas superiores redondeadas. Nace donde está el pulgar y sus botones quedan
 *     ahí mismo. Un cuadro centrado en una pantalla de 6 pulgadas deja las acciones a
 *     media altura, que es justo donde el pulgar no llega sin recolocar la mano.
 *
 *   · En escritorio es un cuadro centrado, porque ahí el puntero llega a todas partes y
 *     lo que importa es el foco visual.
 *
 * El agarradero gris de arriba solo aparece en la versión de celular: es la señal
 * aprendida de "esto se puede bajar para cerrar".
 *
 * EL FONDO SE OSCURECE, PERO YA NO SE DESENFOCA. Desenfocar la pantalla entera es de lo
 * más caro que se le puede pedir a una GPU modesta, y el coste se paga justo en el primer
 * cuadro de la animación — que es exactamente cuando se percibe si algo abre rápido o no.
 * Se compensa con un velo un punto más oscuro, que separa igual de bien.
 */
function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        [
          "fixed inset-0 isolate z-50 bg-[oklch(0.22_0.02_255_/_0.45)]",
          "duration-[180ms] ease-[cubic-bezier(0.2,0,0,1)]",
          "data-open:animate-in data-open:fade-in-0",
          "data-closed:animate-out data-closed:fade-out-0",
        ].join(" "),
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          [
            "fixed z-50 flex flex-col gap-4 bg-popover text-popover-foreground outline-none",
            "duration-[180ms] ease-[cubic-bezier(0.2,0,0,1)]",

            // ── Celular: hoja anclada abajo, de borde a borde ──────────────────
            "inset-x-0 bottom-0 max-h-[88vh] w-full",
            "rounded-t-[var(--r-xl)] px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]",
            "shadow-[var(--sombra-3)]",
            "data-open:animate-in data-open:slide-in-from-bottom-4 data-open:fade-in-0",
            "data-closed:animate-out data-closed:slide-out-to-bottom-4 data-closed:fade-out-0",

            // ── Escritorio: cuadro centrado ────────────────────────────────────
            "sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2",
            "sm:max-h-[85vh] sm:w-[calc(100%-3rem)] sm:max-w-md",
            "sm:-translate-x-1/2 sm:-translate-y-1/2",
            "sm:rounded-[var(--r-xl)] sm:p-6",
            "sm:data-open:slide-in-from-bottom-0 sm:data-open:zoom-in-95",
            "sm:data-closed:slide-out-to-bottom-0 sm:data-closed:zoom-out-95",
          ].join(" "),
          className
        )}
        {...props}
      >
        {/* Agarradero: solo en celular, donde la hoja se arrastra. */}
        <span
          aria-hidden
          className="bg-foreground/15 mx-auto h-1 w-9 shrink-0 rounded-full sm:hidden"
        />

        {children}

        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground absolute top-4 right-4 hidden sm:inline-flex"
              />
            }
          >
            <Icono nombre="cerrar" titulo="Cerrar" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex shrink-0 flex-col gap-1.5 pr-8", className)}
      {...props}
    />
  )
}

/**
 * El pie de la hoja.
 *
 * En celular los botones van APILADOS y a ancho completo, con el principal arriba —el
 * pulgar llega antes ahí—. En escritorio vuelven a una fila alineada a la derecha, que
 * es donde el ojo termina de leer.
 */
function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex shrink-0 flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end [&>*]:w-full sm:[&>*]:w-auto",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Cerrar
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("font-heading text-xl leading-tight font-bold", className)}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-muted-foreground text-sm leading-relaxed *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
