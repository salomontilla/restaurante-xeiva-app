import Link from "next/link";

import { cn } from "@/lib/utils";
import { BotonHoy, CalendarioRango } from "@/modules/ventas/components/calendario-rango";

/**
 * Selector de rango, expresado en JORNADAS y no en días.
 *
 * "Últimos 30 días" traería cuatro domingos y veintiséis días vacíos. Lo que el dueño
 * quiere ver es "las últimas 4 jornadas". El rango por fechas queda al lado, para cuando
 * de verdad hace falta un periodo concreto.
 *
 * DOS BLOQUES, NO UNA FILA SUELTA. Los atajos van en un segmentado hundido —píldoras
 * dentro de una pista gris, y la activa se levanta en blanco— y el rango a medida en su
 * propio control. Antes eran seis controles del mismo peso puestos en fila, y no había
 * forma de ver que unos y otros son dos maneras distintas de hacer lo mismo.
 *
 * Los atajos siguen siendo ENLACES: funcionan sin JavaScript y el estado vive en la URL,
 * así que la pantalla nunca se queda sin forma de cambiar el periodo. El calendario a
 * medida sí necesita JavaScript — ver `calendario-rango.tsx` para por qué compensa.
 */
const PRESETS = [
  { count: 1, label: "Última jornada" },
  { count: 4, label: "Últimas 4 jornadas" },
  { count: 12, label: "Últimas 12 jornadas" },
];

export function RangePicker({
  preset,
  from,
  to,
  totalJornadas,
}: {
  preset: number | null;
  from: string;
  to: string;
  totalJornadas: number;
}) {
  const opciones = PRESETS.filter((o) => o.count <= Math.max(totalJornadas, 1));

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      {/* ── Atajos ──────────────────────────────────────────────────────────── */}
      <div className="flex min-w-0 flex-col gap-2">
        <span className="rotulo">Periodo</span>

        <div className="hundido flex w-full gap-1 overflow-x-auto p-1 lg:w-auto">
          <BotonHoy className="border-transparent bg-transparent" />
          {opciones.map((option) => (
            <ChipRango
              key={option.count}
              href={`/admin/ventas?ultimas=${option.count}`}
              activo={preset === option.count}
            >
              {option.label}
            </ChipRango>
          ))}

          {totalJornadas > 0 ? (
            <ChipRango
              href={`/admin/ventas?ultimas=${totalJornadas}`}
              activo={preset === totalJornadas}
            >
              Todas · {totalJornadas}
            </ChipRango>
          ) : null}
        </div>

        <p className="text-muted-foreground max-w-md text-xs leading-relaxed">
          Una <strong>jornada</strong> es un día con ventas cerradas. El local abre domingos y
          festivos, así que no son días seguidos.
        </p>
      </div>

      {/* ── Rango a medida ──────────────────────────────────────────────────── */}
      <CalendarioRango desde={from} hasta={to} />
    </div>
  );
}

/**
 * Un atajo del segmentado.
 *
 * El activo NO usa el relleno del botón principal: es un filtro que dice qué estás
 * viendo, no una acción que crea algo. Se levanta en blanco sobre la pista hundida, que
 * es la firma de "seleccionado" en todo el resto de la app.
 */
function ChipRango({
  href,
  activo,
  children,
}: {
  href: string;
  activo: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={activo ? "true" : undefined}
      className={cn(
        "font-button flex h-10 shrink-0 items-center rounded-full px-4 text-[0.8125rem] font-bold whitespace-nowrap transition-all duration-[140ms]",
        activo
          ? "bg-card text-foreground shadow-[var(--sombra-1)]"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

