"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "hundido border-t font-bold [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

/**
 * Fila de tabla.
 *
 * SIN hover por defecto. Lo tenía, y ninguna fila del admin es clicable: la fila se
 * iluminaba al pasar el mouse prometiendo una acción que no existe. Un dato que
 * reacciona como si fuera un botón es un dato que miente.
 *
 * Una tabla cuyas filas SÍ naveguen debe pedirlo con `interactive`, y entonces recibe
 * la firma completa: hover, cursor y foco visible.
 */
function TableRow({
  className,
  interactive,
  ...props
}: React.ComponentProps<"tr"> & { interactive?: boolean }) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-border/70 border-b transition-colors last:border-b-0 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted",
        interactive &&
          "hover:bg-muted/50 focus-within:bg-muted/50 cursor-pointer",
        className
      )}
      {...props}
    />
  )
}

/**
 * Encabezado de columna.
 *
 * Recesivo a propósito —gris, pequeño, en versalitas— porque en una tabla de ventas lo
 * que hay que leer son las CIFRAS, no los rótulos. Un encabezado en negro compitiendo
 * con los números hace que la vista rebote entre los dos.
 */
function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "rotulo h-10 px-3 text-left align-middle whitespace-nowrap first:pl-1 last:pr-1 [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-3 py-3.5 align-middle whitespace-nowrap tabular-nums first:pl-1 last:pr-1 [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
