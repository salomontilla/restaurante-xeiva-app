import { cn } from "@/lib/utils";

/**
 * Wordmark de Xeiva.
 *
 * Es tipografía, no el logo: el único archivo de marca que existe hoy es un .ico de
 * 32x32 (`public/xeiva logo v1.ico`), que sirve para la pestaña del navegador pero se
 * deshace a cualquier tamaño mayor. Reproduce lo que dice el logo —"Xeiva" en el rojo
 * de la marca y "Restaurante" debajo— hasta que haya un SVG o un PNG grande.
 *
 * El rojo aquí es texto, nunca relleno: ese color es de --destructive (ver globals.css).
 */
export function Wordmark({
  size = "sm",
  showTagline = false,
  className,
}: {
  size?: "sm" | "lg";
  showTagline?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex flex-col leading-none", className)}>
      <span
        className={cn(
          "text-brand font-heading font-bold",
          size === "lg" ? "text-3xl tracking-[-0.022em]" : "text-lg tracking-[-0.015em]",
        )}
      >
        Xeiva
      </span>
      {showTagline ? (
        <span
          className={cn(
            "text-muted-foreground font-medium uppercase",
            size === "lg" ? "mt-1.5 text-[0.7rem] tracking-[0.28em]" : "text-[0.55rem] tracking-[0.22em]",
          )}
        >
          Restaurante
        </span>
      ) : null}
    </span>
  );
}
