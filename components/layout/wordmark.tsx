import { Icono } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/**
 * La marca.
 *
 * Es tipografía y forma, no un archivo de imagen — y eso es la decisión, no una
 * carencia. Un wordmark dibujado con la fuente escala a cualquier tamaño, se ve nítido
 * en cualquier pantalla, se recolorea solo y cuesta cero bytes. El único archivo de
 * marca que existe es un `.ico` de 32×32 que sirve para la pestaña y se deshace a
 * cualquier tamaño mayor.
 *
 * La ficha redonda con el cubierto es lo que le da cara: sin ella "Xeiva" es una
 * palabra roja, y con ella es un logotipo. El rojo de marca vive AQUÍ y en el botón
 * principal, en ningún otro sitio — en el resto de la app el color significa estado.
 */
export function Wordmark({
  size = "sm",
  showTagline = false,
  tono = "marca",
  className,
}: {
  size?: "sm" | "lg";
  showTagline?: boolean;
  /** `claro` es para fondos oscuros: invierte la ficha y pone el texto en blanco. */
  tono?: "marca" | "claro";
  className?: string;
}) {
  const grande = size === "lg";
  const claro = tono === "claro";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden
        className={cn(
          "flex shrink-0 items-center justify-center rounded-[35%] shadow-[var(--sombra-1)]",
          claro ? "bg-white text-[var(--marca-600)]" : "bg-[var(--marca-600)] text-white",
          grande ? "size-12" : "size-8",
        )}
      >
        <Icono nombre="restaurante" tamano={grande ? "1.6rem" : "1.1rem"} />
      </span>

      <span className="inline-flex flex-col leading-none">
        <span
          className={cn(
            "font-heading font-extrabold",
            claro ? "text-white" : "text-[var(--marca-700)]",
            grande ? "text-[2rem] tracking-[-0.04em]" : "text-xl tracking-[-0.03em]",
          )}
        >
          Xeiva
        </span>
        {showTagline ? (
          <span
            className={cn(
              "font-button font-semibold uppercase",
              claro ? "text-white/65" : "text-muted-foreground",
              grande ? "mt-1.5 text-[0.7rem] tracking-[0.26em]" : "text-[0.55rem] tracking-[0.2em]",
            )}
          >
            Restaurante
          </span>
        ) : null}
      </span>
    </span>
  );
}
