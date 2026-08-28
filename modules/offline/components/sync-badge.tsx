"use client";

import { Icono } from "@/components/ui/icon";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useOffline } from "../offline-provider";

/**
 * Estado de sincronización, siempre visible.
 *
 * Tiene que decir tres cosas DISTINTAS sin ambigüedad, porque significan cosas distintas
 * para el mesero:
 *   · sin conexión        → puede seguir tomando pedidos, pero no tomar mesas nuevas
 *   · N pendientes        → lo que escribió está guardado, todavía no llegó a Caja
 *   · N sin resolver      → el servidor rechazó algo y hace falta que alguien decida
 *
 * Que el mesero nunca crea que perdió un pedido es la mitad del trabajo de esta pantalla.
 */
export function SyncBadge({ onShowConflicts }: { onShowConflicts: () => void }) {
  const { status, pendingCount, conflictCount, refresh, refreshing } = useOffline();

  const offline = status === "offline";

  if (!offline && pendingCount === 0 && conflictCount === 0) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => void refresh()}
        disabled={refreshing}
        aria-label="Actualizar"
      >
        <Icono nombre="actualizar" titulo="Actualizar" className={cn(refreshing && "animate-spin")} />
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {conflictCount > 0 ? (
        <Button
          variant="destructive"
          size="sm"
          onClick={onShowConflicts}
          className="h-9 gap-1.5"
        >
          <Icono nombre="aviso" />
          {conflictCount} sin resolver
        </Button>
      ) : null}

      <button
        type="button"
        onClick={() => void refresh()}
        disabled={refreshing}
        title={
          offline
            ? "Sin señal. Lo que escribas se guarda y sale solo cuando vuelva."
            : pendingCount > 0
              ? "Hay envíos en cola. Toca para reintentar ahora."
              : "Todo llegó a Caja. Toca para actualizar."
        }
        className={cn(
          "font-button flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors",
          offline
            ? "bg-warning-surface text-warning"
            : pendingCount > 0
              ? "bg-[var(--marca-100)] text-[var(--marca-700)]"
              : "bg-muted text-muted-foreground hover:bg-accent",
        )}
      >
        <Icono
          nombre={offline ? "sin_senal" : pendingCount > 0 ? "enviar" : "sincronizado"}
          className={cn(refreshing && "animate-spin")}
        />
        {/* En pantalla angosta queda solo el icono: el `title` y el color siguen
            diciendo qué pasa, y la barra de arriba no tiene sitio para más. */}
        <span className="hidden sm:inline">
          {offline
            ? pendingCount > 0
              ? `Sin señal · ${pendingCount}`
              : "Sin señal"
            : pendingCount > 0
              ? `${pendingCount} por enviar`
              : "Al día"}
        </span>
      </button>
    </div>
  );
}
