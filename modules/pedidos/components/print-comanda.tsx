"use client";

import { ArrowLeft, Check, Printer, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { getTicket, markPrinted, type Ticket } from "../caja-actions";
import { KitchenTicket } from "./kitchen-ticket";

/**
 * Pantalla de impresión de comanda.
 *
 * DECISIÓN QUE IMPORTA: sellar las líneas como impresas NO es automático. El navegador
 * no puede saber si el papel salió bien —la impresora pudo estar sin papel, atascada o
 * apagada— y `window.print()` resuelve igual si el usuario cancela el diálogo.
 *
 * Si se marcara automáticamente y la impresión falla, esas líneas dejarían de aparecer
 * como pendientes y Cocina nunca se enteraría de esa comida. El costo del error es que
 * un cliente no reciba su plato, así que se pregunta.
 *
 * El error contrario —marcar de menos— solo cuesta un papel repetido, y de eso Cocina sí
 * se da cuenta.
 *
 * SOBRE EL FLUJO: la pantalla tiene DOS momentos, no uno.
 *
 *   1. Antes de responder → la pregunta "¿salió bien?" es lo único que importa, y está
 *      abajo, fija, imposible de no ver. Antes eran tres botones del mismo tamaño en una
 *      fila arriba —"Imprimir otra vez", "Volver sin marcar", "Salió bien"— sin decir
 *      cuál era el camino normal ni qué pasaba si uno se equivocaba.
 *   2. Después de marcar → se confirma qué pasó y se ofrece a dónde ir. Antes te
 *      devolvía al mapa de mesas de una, y el cajero se quedaba sin saber si había
 *      quedado marcado.
 */
export function PrintComanda({ orderId, onlyUnprinted }: { orderId: string; onlyUnprinted: boolean }) {
  const router = useRouter();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sealing, setSealing] = useState(false);
  const [sealed, setSealed] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const result = await getTicket(orderId, onlyUnprinted);
      if (cancelled) return;

      if (!result.ok) {
        setError(result.message);
        return;
      }

      setTicket(result.ticket);

      // Se deja pintar la hoja antes de abrir el diálogo del sistema; si no, el
      // navegador puede capturar la página a medio renderizar.
      setTimeout(() => window.print(), 300);
    })();

    return () => {
      cancelled = true;
    };
  }, [orderId, onlyUnprinted]);

  async function seal() {
    setSealing(true);
    const result = await markPrinted(orderId);
    setSealing(false);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    // No se navega de inmediato: el cajero acaba de responder una pregunta y necesita
    // ver que su respuesta quedó registrada antes de irse a otro lado.
    setSealed(result.printed ?? 0);
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <p role="alert" className="text-destructive">
          {error}
        </p>
        <Button variant="outline" onClick={() => router.back()}>
          Volver
        </Button>
      </div>
    );
  }

  if (!ticket) {
    return <p className="text-muted-foreground p-6 text-sm">Preparando la comanda…</p>;
  }

  const tableName = `${ticket.dining_room} · Mesa ${ticket.order.table_label}`;

  return (
    <div className="flex flex-col gap-4 p-4 pb-44 print:p-0 print:pb-0">
      {/* `print:hidden`: los controles no salen en el papel. */}
      <div className="print:hidden">
        <h1 className="text-xl font-semibold">
          {ticket.is_addition ? "Adición" : "Comanda"} · Mesa {ticket.order.table_label}
        </h1>
        <p className="text-muted-foreground text-sm">{ticket.dining_room}</p>
      </div>

      <div className="mx-auto w-full max-w-lg border print:max-w-none print:border-0">
        <KitchenTicket ticket={ticket} />
      </div>

      {/*
       * Barra fija con la decisión. Fija y no en el flujo del documento porque el ticket
       * puede ser largo: si la pregunta queda al final, el cajero imprime y se va sin
       * responderla, y esas líneas siguen contando como pendientes para siempre.
       */}
      <div className="bg-background fixed inset-x-0 bottom-0 border-t p-4 print:hidden">
        <div className="mx-auto flex max-w-lg flex-col gap-3">
          {sealed === null ? (
            <>
              <p className="text-center text-sm font-medium">
                ¿Salió bien el papel de esta comanda?
              </p>

              <Button
                variant="success"
                className="h-14 text-base"
                disabled={sealing || ticket.items.length === 0}
                onClick={() => void seal()}
              >
                <Check className="size-5" />
                {sealing
                  ? "Marcando…"
                  : ticket.items.length === 0
                    ? "No hay nada nuevo que marcar"
                    : "Sí, ya va para Cocina"}
              </Button>

              <div className="flex gap-2">
                <Button variant="outline" className="h-11 flex-1" onClick={() => window.print()}>
                  <RotateCcw className="size-4" />
                  No, imprimir otra vez
                </Button>
                <Button variant="ghost" className="h-11 flex-1" onClick={() => router.back()}>
                  Decidir después
                </Button>
              </div>

              <p className="text-muted-foreground text-center text-xs">
                Si sales sin responder, estas líneas siguen apareciendo como pendientes en el
                panel. No se pierde nada.
              </p>
            </>
          ) : (
            <>
              <p className="text-success flex items-center justify-center gap-2 text-center text-sm font-semibold">
                <Check className="size-4" />
                {sealed === 1
                  ? "1 línea marcada como enviada a Cocina."
                  : `${sealed} líneas marcadas como enviadas a Cocina.`}
              </p>

              <div className="flex gap-2">
                {/*
                 * Volver a la mesa primero: lo más común después de mandar la comanda es
                 * seguir en esa mesa —agregar algo que faltó, o cobrar si ya terminaron—
                 * no irse al mapa completo.
                 */}
                <Button
                  variant="outline"
                  className="h-12 flex-1"
                  onClick={() => router.push(`/caja/mesa/${ticket.order.table_id}`)}
                >
                  <ArrowLeft className="size-4" />
                  Volver a la mesa
                </Button>
                <Button className="h-12 flex-1" onClick={() => router.push("/caja")}>
                  Ir al panel de mesas
                </Button>
              </div>

              <p className="text-muted-foreground text-center text-xs">
                {tableName} · lleva el papel a Cocina.
              </p>

              <Button variant="ghost" size="sm" onClick={() => window.print()}>
                <Printer className="size-3.5" />
                Reimprimir esta comanda
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
